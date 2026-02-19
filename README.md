# LMMG SCRAPPER

**LMMG SCRAPPER** es una herramienta de inteligencia comercial diseñada para identificar oportunidades B2B en tiempo real. Su función principal es escanear negocios locales (ej: "Sushis en Maipú") y detectar cuáles **no tienen sitio web**, facilitando la venta de servicios de desarrollo web y marketing digital.

![LMMG Scrapper Screenshot](public/screenshot.png)

## 🚀 Arquitectura Híbrida

El proyecto utiliza una arquitectura moderna de dos partes:

1.  **Frontend (Interfaz Web)**: Construido con **Next.js 14**, Tailwind CSS y Shadcn/UI. Es la cara visible donde buscas y ves los resultados.
2.  **Backend (Cerebro)**: Construido con **Python (Flask)**. Es el motor que navega por internet, simula ser un humano y extrae la información de contactos y estado web.

## 🛠️ Requisitos Previos (Para instalar en otro PC)

Si quieres mover este proyecto a otro computador, necesitas instalar estos dos programas base primero:

1.  **Node.js** (v18 o superior): Para ejecutar el Frontend. [Descargar aquí](https://nodejs.org/).
2.  **Python** (v3.10 o superior): Para ejecutar el Backend. [Descargar aquí](https://python.org/).

## 📦 Guía de Instalación (Paso a Paso)

Sigue estos pasos en el nuevo computador:

### 1. Preparar el Backend (Python)
Abre una terminal en la carpeta `backend`:

```bash
cd backend
# Crear un entorno virtual (para no mezclar librerías)
python -m venv venv

# Activar el entorno
# En Windows:
.\venv\Scripts\activate
# En Mac/Linux:
# source venv/bin/activate

# Instalar las dependencias
pip install -r requirements.txt
```

### 2. Preparar el Frontend (Web)
Abre **otra** terminal en la carpeta `web-scraper` (o la raíz del proyecto web):

```bash
cd web-scraper
# Instalar dependencias de Next.js
npm install
```

## ▶️ Cómo Ejecutar (Día a Día)

Necesitas tener **dos terminales abiertas** simultáneamente:

**Terminal 1 (Backend):**
```bash
cd backend
.\venv\Scripts\activate
python main.py
# Verás: Running on http://127.0.0.1:8000
```

**Terminal 2 (Frontend):**
```bash
cd web-scraper
npm run dev
# Verás: Ready in http://localhost:3000
```

¡Listo! Abre tu navegador en `http://localhost:3000` y empieza a buscar leads.

## ⚠️ Solución de Problemas Comunes

*   **Error "pip no reconocido"**: Asegúrate de haber instalado Python y marcado la casilla "Add Python to PATH" durante la instalación.
*   **No encuentra resultados**: Google puede bloquear búsquedas si haces demasiadas muy rápido. El sistema tiene "esperas" automáticas, pero úsalo con moderación.
*   **Botones de contacto no hacen nada**: Asegúrate de tener configurado WhatsApp Web o una aplicación de teléfono en tu PC.

---
Desarrollado para **LMMG**.
