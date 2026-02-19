"use client";

import { useState, useEffect } from "react";
import { Search, Globe, MapPin, Loader2, AlertCircle, CheckCircle2, Filter, Target } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Mock data type for now
type Lead = {
  id: string;
  name: string;
  address: string;
  phone?: string;
  hasWebsite: boolean;
  websiteUrl?: string;
  status: "active" | "no-web";
  city?: string;
};

export default function Home() {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [leads, setLeads] = useState<Lead[]>([]);

  const [totalNoWeb, setTotalNoWeb] = useState<number>(0);
  const [showOnlyNoWeb, setShowOnlyNoWeb] = useState(false);

  // Fetch stats on mount
  const fetchStats = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${apiUrl}/stats`);
      if (res.ok) {
        const data = await res.json();
        setTotalNoWeb(data.total_no_web || 0);
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword || !location) return;

    setIsLoading(true);
    setLeads([]);

    try {
      // Use environment variable for API URL or default to localhost
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

      const response = await fetch(`${apiUrl}/scrape`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword, location }),
      });

      const data = await response.json();

      if (data.leads) {
        setLeads(data.leads);
        // Refresh stats after search as new leads might be added
        fetchStats();
      } else {
        console.error("No leads found or error:", data);
      }
    } catch (error) {
      console.error("Error fetching leads:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter logic
  const displayedLeads = showOnlyNoWeb
    ? leads.filter(lead => !lead.hasWebsite)
    : leads;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 p-8 font-sans">
      <main className="max-w-5xl mx-auto space-y-12">
        {/* Header */}
        <section className="space-y-4 text-center py-10">
          <h1 className="text-5xl font-bold tracking-tighter bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
            LMMG SCRAPPER
          </h1>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
            Encuentra negocios locales sin presencia digital y conviértelos en clientes.
            Potenciado por búsqueda pública inteligente.
          </p>
        </section>

        {/* Search Bar */}
        <Card className="bg-zinc-900/50 border-zinc-800 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Búsqueda de Prospectos</CardTitle>
            <CardDescription>
              Ingresa el tipo de negocio y la ciudad para comenzar el rastreo.
            </CardDescription>
            {/* Stats Display */}
            <div className="mt-4 p-4 bg-zinc-950/50 rounded-lg border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center border border-green-500/20">
                  <Target className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-zinc-400 text-sm">Prospectos sin web (Total)</p>
                  <p className="text-2xl font-bold text-white leading-none">{totalNoWeb}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-zinc-900 px-3 py-2 rounded-full border border-zinc-800">
                <Filter className="h-4 w-4 text-zinc-400" />
                <span className="text-sm text-zinc-300 mr-2">Solo sin sitio web</span>
                <Switch
                  checked={showOnlyNoWeb}
                  onCheckedChange={setShowOnlyNoWeb}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <Input
                  placeholder="Ej: Dentista, Abogado, Sushi..."
                  className="pl-9"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
              <div className="flex-1 relative">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <Input
                  placeholder="Ej: Viña del Mar, Santiago..."
                  className="pl-9"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={isLoading} className="md:w-32">
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Buscando
                  </>
                ) : (
                  "Buscar Leads"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results */}
        {displayedLeads.length > 0 ? (
          <section className="space-y-6">
            <h2 className="text-2xl font-semibold flex items-center gap-2">
              <CheckCircle2 className="text-green-500" />
              Resultados Disponibles ({displayedLeads.length})
            </h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {displayedLeads.map((lead) => (
                <Card key={lead.id} className={cn(
                  "border-l-4 transition-all hover:scale-[1.02]",
                  lead.hasWebsite ? "border-l-zinc-700" : "border-l-green-500 border-zinc-700 bg-zinc-900"
                )}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xl font-bold text-white">{lead.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-2 text-sm text-zinc-400">
                      <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-zinc-500" />
                      <span>{lead.address || "Dirección no especificada"}</span>
                    </div>

                    <div className="flex items-center gap-2 text-sm justify-between">
                      <div className="flex items-center gap-2">
                        <Globe className={cn("h-4 w-4 shrink-0", lead.hasWebsite ? "text-blue-400" : "text-green-500")} />
                        {lead.hasWebsite ? (
                          <a href={lead.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline truncate max-w-[200px]">
                            Sitio Web Detectado
                          </a>
                        ) : (
                          <span className="text-green-400 font-bold uppercase tracking-wide text-xs">
                            ¡Sin Sitio Web!
                          </span>
                        )}
                      </div>
                      {!lead.hasWebsite && (
                        <span className="bg-green-500/10 text-green-400 text-xs px-2 py-1 rounded border border-green-500/20">
                          Oportunidad
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <span className="h-4 w-4 flex items-center justify-center text-zinc-500">📞</span>
                      <span className={lead.phone && lead.phone !== "No disponible" ? "text-zinc-200" : "text-zinc-600"}>
                        {lead.phone || "Teléfono no encontrado"}
                      </span>
                    </div>
                  </CardContent>

                  <CardFooter className="flex flex-col gap-2 pt-0">
                    {!lead.hasWebsite && (
                      <>
                        {lead.phone && lead.phone.includes("9") && (
                          <Button
                            size="sm"
                            className="w-full bg-green-600 hover:bg-green-700 text-white border-none gap-2"
                            onClick={() => window.open(`https://wa.me/${lead.phone?.replace(/[^0-9]/g, '')}`, '_blank')}
                          >
                            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                            Contactar por WhatsApp
                          </Button>
                        )}

                        <div className="flex gap-2 w-full">
                          {lead.phone && lead.phone !== "No disponible" && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1 border-zinc-700 hover:bg-zinc-800"
                              onClick={() => window.open(`tel:${lead.phone}`, '_self')}
                            >
                              Llamar
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 border-zinc-700 hover:bg-zinc-800 gap-2"
                            onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.name + " " + lead.city)}`, '_blank')}
                          >
                            <MapPin className="h-3 w-3" />
                            Ver en Maps
                          </Button>
                        </div>
                      </>
                    )}

                    {lead.hasWebsite && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full opacity-50 cursor-not-allowed"
                        disabled
                      >
                        Tiene Página Web
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </div>
          </section>
        ) : (leads.length > 0 && showOnlyNoWeb && (
          <div className="text-center py-12 text-zinc-400">
            <p>No hay resultados sin sitio web para esta búsqueda.</p>
          </div>
        ))}
      </main>
    </div >
  );
}
