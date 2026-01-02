
import React from 'react';

const DocumentViewer: React.FC = () => {
  const sections = [
    {
      title: "I. Configuración Inicial y Gobernanza",
      content: "Google AI Studio es un entorno basado en navegador. El acceso es vía aistudio.google.com. Permite hasta 10 proyectos simultáneos y las claves de API (API Keys) deben tratarse como credenciales críticas, recomendándose el uso de variables de entorno (GEMINI_API_KEY)."
    },
    {
      title: "II. Jerarquía de Modelos Gemini",
      content: "Gemini 2.5 Pro: Razonamiento complejo, 1M de tokens. Gemini 2.5 Flash: Velocidad y volumen. Gemini 3 (Preview): Modelos con capacidades de Thinking muy altas para flujos agénticos."
    },
    {
      title: "III. Ingeniería de Prompts (Playground)",
      content: "La pestaña Chat permite configurar el mindset de la IA. Parámetros clave: Temperatura (0.0 para determinismo, 1.0+ para creatividad), Top-P y Top-K para control de aleatoriedad, y System Instructions para definir el rol de la IA."
    },
    {
      title: "IV. Funciones Avanzadas",
      content: "Function Calling: Gemini actúa como orquestador invocando herramientas externas. File Search/RAG: Sistema gestionado para cargar PDF/JSON con citas automáticas. Grounding: Conecta el modelo con Google Search para datos verificables."
    },
    {
      title: "V. Generación Multimedia y Live API",
      content: "Multimodal Live API permite interacciones de voz y video bidireccionales de baja latencia vía WebSockets, soportando interrupciones (barge-in)."
    },
    {
      title: "VI. Creación de Apps (Build Mode)",
      content: "Función Build para generar apps web completas (React/Angular) usando lenguaje natural y 'Vibe Coding' con exportación directa a GitHub o Firebase."
    }
  ];

  return (
    <div className="p-6 md:p-10 h-full overflow-y-auto bg-slate-50">
      <div className="max-w-4xl mx-auto">
        <div className="bg-gradient-to-r from-green-600 to-emerald-500 p-10 rounded-[3rem] text-white mb-10 shadow-2xl shadow-green-100">
          <h2 className="text-3xl font-bold mb-4">Manual de Referencia Rápida</h2>
          <p className="text-green-50 opacity-90 max-w-lg">
            Consulta rápida de los pilares técnicos de Google AI Studio basados en los informes oficiales.
          </p>
        </div>

        <div className="grid gap-8">
          {sections.map((sec, idx) => (
            <div key={idx} className="bg-white p-8 rounded-[2rem] border border-slate-200 hover:border-green-300 transition-all hover:shadow-xl hover:shadow-slate-200/50">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-3">
                <span className="w-8 h-8 bg-green-100 text-green-700 rounded-lg flex items-center justify-center text-sm">{idx + 1}</span>
                {sec.title}
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                {sec.content}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 p-8 bg-blue-50 rounded-[2rem] border border-blue-100 flex items-start gap-4">
           <i className="fas fa-info-circle text-blue-500 text-xl mt-1"></i>
           <div>
              <p className="text-blue-800 font-bold mb-1">Analogía de Aprendizaje:</p>
              <p className="text-blue-700 text-sm italic">
                "Manejar Google AI Studio es como ser el director de una orquesta altamente tecnificada; no necesitas tocar cada instrumento (escribir cada línea de código), sino saber dar las instrucciones precisas (prompts)."
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentViewer;
