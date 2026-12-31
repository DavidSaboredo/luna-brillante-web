// Textos fijos de la guía y la política de privacidad (los textos de la revista de la tejedora quedan en español).
type Dic = Record<string, string>;

const es: Dic = {
  "guia.volver": "← Volver a la revista",
  "guia.titulo": "Guía de puntos y símbolos",
  "guia.sub": "Todo lo que necesitás para tejer los proyectos de la revista.",
  "guia.aviso": "Esta guía es de las revistas de Luna Brillante y está escrita en español.",
  "guia.simbolos": "Símbolos y abreviaturas",
  "guia.comoLoDicen": "Cómo lo dicen las tejedoras",
  "guia.comoLoDicenTexto":
    "En las revistas argentinas los puntos tienen otros nombres que en los patrones en inglés. Esta tabla une los dos mundos.",
  "guia.palabras": "Palabras de tejedora",
  "guia.muestra": "Hacer una muestra",
  "guia.altura": "Dar altura a la hilera",
  "guia.alturaTexto":
    "Al terminar una hilera, girá la labor y hacé cadenetas para que el primer punto quede a la altura del resto.",
  "guia.siHilera": "Si la hilera es de…",
  "guia.cadenetas": "Cadenetas",
  "guia.leerDiagramas": "Para leer los diagramas",
  "guia.agujaHebra": "Aguja y hebra: cómo tomarlas",
  "guia.unir": "Cómo unir las piezas",
  "guia.terminaciones": "Terminaciones prolijas",
  "guia.leerUnDiagrama": "Cómo leer un diagrama",
  "guia.cuidado": "Cuidado de tus prendas",
  "priv.volver": "← Volver al inicio",
  "priv.titulo": "Política de privacidad",
  "priv.datos": "Qué datos usamos",
  "priv.datosTexto":
    "La aplicación no te pide registrarte ni guarda datos personales en nuestros servidores. Los proyectos y preferencias que armás se guardan solamente en tu dispositivo.",
  "priv.ia": "Fotos y consultas a Luna IA",
  "priv.iaTexto":
    "Hoy la aplicación no envía fotos ni consultas a ningún servicio externo. Si más adelante se suma el asistente Luna IA y lo usás o subís una foto, el contenido se envía a nuestro proveedor de inteligencia artificial (Anthropic) solo para generar la respuesta. No lo usamos para publicidad ni lo vendemos a terceros.",
  "priv.cookies": "Cookies y publicidad",
  "priv.cookiesTexto": "No usamos publicidad ni rastreadores de terceros. Los videos de Monica se ven con YouTube en modo de privacidad mejorada: la app se conecta con YouTube recién cuando tocás reproducir.",
  "priv.derechos": "Tus derechos",
  "priv.derechosTexto": "Podés borrar los datos guardados limpiando los datos de la aplicación desde tu dispositivo.",
  "priv.creditos": "Créditos",
  "priv.creditosTexto": "Peinados «Recogido vintage» y «Largo con ondas» del maniquí: Elvaerwyn, de la comunidad MakeHuman, con licencia CC BY, adaptados para esta aplicación.",
  "priv.contacto": "Contacto",
  "priv.contactoTexto": "Por cualquier consulta escribinos a {c}.",
  "priv.actualizacion": "Última actualización: 31 de octubre de 2026.",
};

const en: Dic = {
  "guia.volver": "← Back to the magazine",
  "guia.titulo": "Guide to stitches and symbols",
  "guia.sub": "Everything you need to make the magazine projects.",
  "guia.aviso": "This guide comes from the Luna Brillante magazines and is written in Spanish.",
  "guia.simbolos": "Symbols and abbreviations",
  "guia.comoLoDicen": "How crocheters call things",
  "guia.comoLoDicenTexto":
    "In Argentine magazines the stitches have different names than in English patterns. This table joins both worlds.",
  "guia.palabras": "Crocheter's vocabulary",
  "guia.muestra": "Making a swatch",
  "guia.altura": "Turning chains for each row",
  "guia.alturaTexto": "At the end of a row, turn your work and chain so the first stitch reaches the height of the rest.",
  "guia.siHilera": "If the row is made of…",
  "guia.cadenetas": "Chains",
  "guia.leerDiagramas": "Reading the charts",
  "guia.agujaHebra": "Hook and yarn: how to hold them",
  "guia.unir": "How to join the pieces",
  "guia.terminaciones": "Neat finishing",
  "guia.leerUnDiagrama": "How to read a chart",
  "guia.cuidado": "Caring for your garments",
  "priv.volver": "← Back to home",
  "priv.titulo": "Privacy policy",
  "priv.datos": "What data we use",
  "priv.datosTexto":
    "The app does not ask you to sign up and does not store personal data on our servers. The projects and preferences you create are saved only on your device.",
  "priv.ia": "Photos and questions to Luna AI",
  "priv.iaTexto":
    "Today the app does not send photos or questions to any external service. If the Luna AI assistant is added later and you use it or upload a photo, the content is sent to our artificial intelligence provider (Anthropic) only to generate the answer. We do not use it for advertising or sell it to third parties.",
  "priv.cookies": "Cookies and advertising",
  "priv.cookiesTexto": "We do not use advertising or third-party trackers. Monica's videos play through YouTube in privacy-enhanced mode: the app only connects to YouTube when you press play.",
  "priv.derechos": "Your rights",
  "priv.derechosTexto": "You can delete the saved data by clearing the app data from your device.",
  "priv.creditos": "Credits",
  "priv.creditosTexto": "“Vintage updo” and “Long and wavy” mannequin hairstyles: Elvaerwyn, from the MakeHuman community, licensed under CC BY and adapted for this app.",
  "priv.contacto": "Contact",
  "priv.contactoTexto": "For any question write to us at {c}.",
  "priv.actualizacion": "Last updated: October 31, 2026.",
};

const pt: Dic = {
  "guia.volver": "← Voltar à revista",
  "guia.titulo": "Guia de pontos e símbolos",
  "guia.sub": "Tudo o que você precisa para fazer os projetos da revista.",
  "guia.aviso": "Este guia vem das revistas da Luna Brillante e está escrito em espanhol.",
  "guia.simbolos": "Símbolos e abreviaturas",
  "guia.comoLoDicen": "Como as tecelãs chamam",
  "guia.comoLoDicenTexto":
    "Nas revistas argentinas os pontos têm outros nomes que nas receitas em inglês. Esta tabela une os dois mundos.",
  "guia.palabras": "Vocabulário de tecelã",
  "guia.muestra": "Fazer uma amostra",
  "guia.altura": "Dar altura à carreira",
  "guia.alturaTexto":
    "Ao terminar uma carreira, vire o trabalho e faça correntes para que o primeiro ponto fique na altura dos demais.",
  "guia.siHilera": "Se a carreira é de…",
  "guia.cadenetas": "Correntes",
  "guia.leerDiagramas": "Para ler os gráficos",
  "guia.agujaHebra": "Agulha e fio: como segurar",
  "guia.unir": "Como unir as peças",
  "guia.terminaciones": "Acabamentos bem feitos",
  "guia.leerUnDiagrama": "Como ler um gráfico",
  "guia.cuidado": "Cuidados com as suas peças",
  "priv.volver": "← Voltar ao início",
  "priv.titulo": "Política de privacidade",
  "priv.datos": "Quais dados usamos",
  "priv.datosTexto":
    "O aplicativo não pede cadastro e não guarda dados pessoais em nossos servidores. Os projetos e preferências que você cria ficam salvos somente no seu dispositivo.",
  "priv.ia": "Fotos e perguntas à Luna IA",
  "priv.iaTexto":
    "Hoje o aplicativo não envia fotos nem perguntas a nenhum serviço externo. Se mais adiante o assistente Luna IA for adicionado e você usá-lo ou enviar uma foto, o conteúdo é enviado ao nosso provedor de inteligência artificial (Anthropic) apenas para gerar a resposta. Não usamos para publicidade nem vendemos a terceiros.",
  "priv.cookies": "Cookies e publicidade",
  "priv.cookiesTexto": "Não usamos publicidade nem rastreadores de terceiros. Os vídeos da Monica são exibidos pelo YouTube no modo de privacidade aprimorada: o app só se conecta ao YouTube quando você aperta reproduzir.",
  "priv.derechos": "Seus direitos",
  "priv.derechosTexto": "Você pode apagar os dados salvos limpando os dados do aplicativo no seu dispositivo.",
  "priv.creditos": "Créditos",
  "priv.creditosTexto": "Penteados “Preso vintage” e “Longo com ondas” do manequim: Elvaerwyn, da comunidade MakeHuman, com licença CC BY, adaptados para este aplicativo.",
  "priv.contacto": "Contato",
  "priv.contactoTexto": "Para qualquer dúvida escreva para {c}.",
  "priv.actualizacion": "Última atualização: 31 de outubro de 2026.",
};

export const textosPaginas = { es, en, pt };
export type ClavePagina = keyof typeof es;
