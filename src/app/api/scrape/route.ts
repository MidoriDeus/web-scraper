import { NextResponse } from "next/server";
import puppeteer from "puppeteer";

export async function POST(req: Request) {
    try {
        const { keyword, location } = await req.json();

        if (!keyword || !location) {
            return NextResponse.json(
                { error: "Faltan parámetros de búsqueda" },
                { status: 400 }
            );
        }

        // Launch Puppeteer
        // Note: In production (Vercel), this requires simpler setup or specialized service.
        // Locally, this works fine.
        const browser = await puppeteer.launch({
            headless: true, // "new" is default now
            args: ["--no-sandbox", "--disable-setuid-sandbox"],
        });

        const page = await browser.newPage();

        // Set a realistic User-Agent to avoid immediate blocking
        await page.setUserAgent(
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        );

        // Strategy: Search specifically on Google Maps context or Local Pack
        // We use a specific tbm=lcl (Local) URL parameter or search query format
        const searchQuery = `${keyword} ${location}`;
        console.log(`Scraping for: ${searchQuery}`);

        await page.goto(`https://www.google.com/search?q=${encodeURIComponent(searchQuery)}&tbm=lcl&hl=es-419`, {
            waitUntil: "networkidle2"
        });

        // Wait for the local results container
        try {
            await page.waitForSelector('div[role="heading"]', { timeout: 5000 });
        } catch (e) {
            console.log("Selector timeout, trying to continue anyway...");
        }

        const results = await page.evaluate(() => {
            const items: any[] = [];
            // Select all elements that look like a business card in the Local Pack list
            // Google's classes change often, so we rely on structure (aria roles, generic divs)

            // In the "tbm=lcl" view, listings are often blocks with class 'Sk0GYb' or similar, 
            // but it's safer to look for the container of the heading.
            const headings = document.querySelectorAll('div[role="heading"]');

            headings.forEach((h) => {
                const container = h.closest('.C8TUKc') || h.closest('.VkpGBb') || h.parentElement?.parentElement?.parentElement;

                if (container) {
                    const textContent = container.textContent || "";
                    const name = h.textContent?.trim() || "Nombre desconocido";

                    // --- DETECCION DE SITIO WEB ---
                    // Buscamos enlaces que digan "Sitio web", "Website" o icono de mundo
                    const links = Array.from(container.querySelectorAll('a'));
                    const websiteLink = links.find(a => {
                        const aria = a.getAttribute('aria-label') || "";
                        const text = a.textContent?.toLowerCase() || "";
                        return aria.includes("Sitio web") || text.includes("sitio web") || text.includes("website");
                    });

                    const hasWebsite = !!websiteLink;

                    // --- EXTRACCION DE TELEFONO ---
                    // Buscamos patrones de teléfono (+56 9, 2 2, etc) en el texto del contenedor
                    // O buscamos el elemento especifico
                    // Regex simple para telefonos chilenos/generico
                    const phoneMatch = textContent.match(/(\+?56\s?9\s?\d{4}\s?\d{4})|(\+?56\s?2\s?\d{4}\s?\d{4})|(\d{2}\s\d{3}\s\d{4})|(Call|Llamar)/);

                    // A veces el telefono está en un span hijo especifico, intentamos limpiar el texto
                    // Extraemos todo el texto y buscamos algo que parezca telefono si el regex falla
                    let phone = "No disponible";

                    // Intento de busqueda mas dirigida por texto visible
                    const spans = Array.from(container.querySelectorAll('span'));
                    const phoneSpan = spans.find(s => s.textContent?.match(/(\+56|09|\d{2}\s\d{4})/));
                    if (phoneSpan) {
                        phone = phoneSpan.textContent?.trim() || phone;
                    }

                    items.push({
                        name,
                        hasWebsite,
                        phone: phone === "No disponible" && phoneMatch ? "Posible Tel: " + phoneMatch[0] : phone,
                        address: "Dirección en mapa", // Dificil de extraer con precisión sin selectores exactos
                        rawText: textContent.substring(0, 100) // Debug
                    });
                }
            });

            return items;
        });

        await browser.close();

        const leads = results.map((item, index) => ({
            id: index.toString(),
            name: item.name,
            address: item.address,
            phone: item.phone,
            hasWebsite: item.hasWebsite,
            status: item.hasWebsite ? "active" : "no-web", // Active = Tiene web (no nos sirve tanto), No-web = Lead
            // Extra info for debug if needed
        }));

        // If no results found (Google blocked or selectors changed), return mock for demo
        if (leads.length === 0) {
            return NextResponse.json({
                message: "No se encontraron resultados (Posible bloqueo o selector obsoleto), usando datos de prueba.",
                leads: [
                    {
                        id: "demo-1",
                        name: `${keyword} Demo 1`,
                        address: `Calle Principal 1, ${location}`,
                        hasWebsite: false,
                        status: "no-web"
                    },
                    {
                        id: "demo-2",
                        name: `${keyword} Expertos`,
                        address: `Av. Central 55, ${location}`,
                        hasWebsite: true,
                        websiteUrl: "http://example.com",
                        status: "active"
                    }
                ]
            });
        }

        return NextResponse.json({ leads });

    } catch (error) {
        console.error("Scrape error:", error);
        return NextResponse.json(
            { error: "Error al realizar el scraping" },
            { status: 500 }
        );
    }
}
