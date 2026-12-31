// Textos del taller 3D en inglés y portugués. El taller está escrito en español y arma su HTML sobre la marcha:
// acá se traduce cada texto cuando aparece en pantalla. Lo que no está en la lista queda en español.
// Formato: español|inglés|portugués
(function () {
  var idioma = window.LUNA && window.LUNA.idioma;
  if (!idioma || idioma === "es") return;
  document.documentElement.lang = idioma;
  var LISTA = `Deshacer|Undo|Desfazer
Rehacer|Redo|Refazer
Nuevo|New|Novo
Telas y puntos|Fabrics and stitches|Tecidos e pontos
Base (A)|Base (A)|Base (A)
Relajada|Relaxed|Relaxada
Mano en cadera|Hand on hip|Mão no quadril
Caminando|Walking|Caminhando
Saludo|Waving|Aceno
Desfile|Runway|Desfile
Neutra|Neutral|Neutra
Sonrisa suave|Soft smile|Sorriso suave
Sonrisa|Smile|Sorriso
Sorpresa|Surprise|Surpresa
Seria (desfile)|Serious (runway)|Séria (desfile)
Guiño|Wink|Piscadela
Hombro izq.|Left shoulder|Ombro esq.
Brazo izq.|Left arm|Braço esq.
Antebrazo izq.|Left forearm|Antebraço esq.
Muñeca izq.|Left wrist|Pulso esq.
Hombro der.|Right shoulder|Ombro dir.
Brazo der.|Right arm|Braço dir.
Antebrazo der.|Right forearm|Antebraço dir.
Muñeca der.|Right wrist|Pulso dir.
Muslo izq.|Left thigh|Coxa esq.
Rodilla izq.|Left knee|Joelho esq.
Pie izq.|Left foot|Pé esq.
Muslo der.|Right thigh|Coxa dir.
Rodilla der.|Right knee|Joelho dir.
Pie der.|Right foot|Pé dir.
Dulce|Sweet|Doce
Elegante|Elegant|Elegante
Felina|Feline|Felina
Marcada|Defined|Marcada
Delicada|Delicate|Delicada
Traviesa|Playful|Travessa
Miel|Honey|Mel
Marrón|Brown|Castanho
Verde|Green|Verde
Turquesa|Turquoise|Turquesa
Azul|Blue|Azul
Celeste|Light blue|Azul-claro
Azul profundo|Deep blue|Azul profundo
Gris|Gray|Cinza
Hielo|Ice|Gelo
Puesto ahora|Wearing now|Usando agora
Para completar|Finishing touches|Para completar
Diseños listos|Ready-made designs|Designs prontos
Cara y pelo|Face and hair|Rosto e cabelo
Puntos de crochet|Crochet stitches|Pontos de crochê
Forma y largo|Shape and length|Forma e comprimento
Detalles de crochet|Crochet details|Detalhes de crochê
Medidas y ajustes|Measurements and settings|Medidas e ajustes
Pieza que estás cambiando|Piece you are changing|Parte que você está mudando
Elegí una pieza|Choose a piece|Escolha uma parte
También podés tocarla en el maniquí.|You can also tap it on the mannequin.|Você também pode tocar nela no manequim.
Primero elegí una prenda en el panel Prendas.|First choose a garment in the Garments panel.|Primeiro escolha uma peça no painel Peças.
Esta pieza muestra la tela original del modelo. Elegí una tela o un punto para cambiarla.|This piece shows the model's original fabric. Choose a fabric or stitch to change it.|Esta parte mostra o tecido original do modelo. Escolha um tecido ou ponto para mudar.
Copiar esta tela y color a|Copy this fabric and color to|Copiar este tecido e cor para
Toda la prenda|Whole garment|Peça inteira
Todo el conjunto|Whole outfit|Conjunto todo
Usar la tela original del modelo|Use the model's original fabric|Usar o tecido original do modelo
Prendas|Garments|Peças
Telas|Fabrics|Tecidos
Crochet|Crochet|Crochê
Tela|Fabric|Tecido
Apliques|Appliqués|Apliques
Accesorios|Accessories|Acessórios
Diseños|Designs|Designs
Pose|Pose|Pose
Maniquí|Mannequin|Manequim
3D y patrón|3D and pattern|3D e molde
Patrón|Pattern|Molde
Frente|Front|Frente
Lado|Side|Lado
Espalda|Back|Costas
Girar|Rotate|Girar
Inmersivo|Focus|Imersivo
Mostrar paneles|Show panels|Mostrar painéis
Puntos grandes|Large stitches|Pontos grandes
Puntos ampliados|Large stitches|Pontos ampliados
Moldería|Patterns|Moldes
Ajustar|Fit|Ajustar
Acercar|Zoom in|Aproximar
Alejar|Zoom out|Afastar
Encuadrar|Frame|Enquadrar
Capas|Layers|Camadas
Pieza seleccionada|Selected piece|Parte selecionada
Terminar prenda|Finish garment|Finalizar peça
¡Prenda terminada!|Garment finished!|Peça pronta!
Guardar imagen|Save image|Salvar imagem
Imagen guardada|Image saved|Imagem salva
Seguir editando|Keep editing|Continuar editando
Taller|Studio|Ateliê
Tu diseño|Your design|Seu design
Diseño de ejemplo|Sample design|Design de exemplo
Diseño nuevo|New design|Novo design
Guardado en este navegador|Saved in this browser|Salvo neste navegador
Cargando maniquí…|Loading mannequin…|Carregando manequim…
Cargando prenda…|Loading garment…|Carregando peça…
Cargando moldes…|Loading patterns…|Carregando moldes…
No se pudo cargar la prenda|The garment could not be loaded|Não foi possível carregar a peça
No se pudo dibujar este molde.|This pattern could not be drawn.|Não foi possível desenhar este molde.
Arrastrá para girar, rueda para acercar. Tocá una parte de la prenda para cambiarle la tela o el punto.|Drag to rotate, scroll to zoom. Tap a part of the garment to change its fabric or stitch.|Arraste para girar, role para aproximar. Toque em uma parte da peça para mudar o tecido ou o ponto.
Tela y crochet, listos para tejer|Fabric and crochet, ready to make|Tecido e crochê, prontos para fazer
Combinaciones de color|Color combinations|Combinações de cores
Vestidos|Dresses|Vestidos
Polleras|Skirts|Saias
Remeras y tops|T-shirts and tops|Camisetas e tops
Suéteres y abrigos|Sweaters and coats|Suéteres e casacos
Pantalones y shorts|Trousers and shorts|Calças e shorts
Trajes|Suits|Ternos
Calzado|Shoes|Calçados
en uso|in use|em uso
Seda y felpa|Silk and plush|Seda e pelúcia
Popelina y granny|Poplin and granny|Popeline e granny
Jean y malla|Denim and mesh|Jeans e rede
Lino y flores|Linen and flowers|Linho e flores
Cuero y abanico|Leather and fan|Couro e leque
Luna|Moon|Lua
Aplica telas y crochet a las piezas del conjunto según su función: cuerpo, mangas, falda, pantalón o capa.|Applies fabrics and crochet to each piece by its role: body, sleeves, skirt, trousers or cape.|Aplica tecidos e crochê às partes conforme a função: corpo, mangas, saia, calça ou capa.
Buscar un punto|Search stitches|Buscar um ponto
Tipo de punto|Stitch type|Tipo de ponto
Sugeridos para esta pieza|Suggested for this piece|Sugeridos para esta parte
Básicos|Basics|Básicos
Básico|Basic|Básico
Todos los puntos|All stitches|Todos os pontos
No hay puntos con ese nombre.|No stitches with that name.|Nenhum ponto com esse nome.
punto|stitch|ponto
Elegí una pieza en el 3D o en Capas y después una tela.|Choose a piece in 3D or in Layers, then a fabric.|Escolha uma parte no 3D ou em Camadas e depois um tecido.
Elige una pieza en la ventana 3D o en el patrón 2D para cambiar su tela, su color y su muestra de crochet.|Choose a piece in the 3D view or the 2D pattern to change its fabric, color and crochet gauge.|Escolha uma parte na janela 3D ou no molde 2D para mudar o tecido, a cor e a amostra de crochê.
Todavía no hay capas. Elegí una prenda en la biblioteca.|No layers yet. Choose a garment in the library.|Ainda não há camadas. Escolha uma peça na biblioteca.
Agrega una prenda desde la Biblioteca para ver sus piezas de patrón.|Add a garment from the Library to see its pattern pieces.|Adicione uma peça da Biblioteca para ver as partes do molde.
Agrega una prenda primero|Add a garment first|Adicione uma peça primeiro
Agregá una prenda primero|Add a garment first|Adicione uma peça primeiro
Soltalo sobre una prenda del maniquí|Drop it on a garment|Solte sobre uma peça do manequim
Textura original del modelo|Original model texture|Textura original do modelo
Esta pieza muestra la tela original del modelo. Elegí una tela o un punto en Telas para cambiarla.|This piece shows the model's original fabric. Choose a fabric or stitch in Fabrics to change it.|Esta parte mostra o tecido original do modelo. Escolha um tecido ou ponto em Tecidos para mudar.
Ver molde|See pattern|Ver molde
Modelo 3D real · sin patrón 2D (usa "Moldería" arriba)|Real 3D model · no 2D pattern (use Patterns above)|Modelo 3D real · sem molde 2D (use Moldes acima)
Material|Material|Material
Color|Color|Cor
Color 2|Color 2|Cor 2
Volumen|Volume|Volume
Largo|Length|Comprimento
Relieve|Relief|Relevo
Escala del estampado|Print scale|Escala da estampa
Puntos por 10 cm|Stitches per 10 cm|Pontos por 10 cm
Vueltas por 10 cm|Rows per 10 cm|Carreiras por 10 cm
Aplicar a toda la prenda|Apply to the whole garment|Aplicar à peça inteira
Aplicar a todo el conjunto|Apply to the whole outfit|Aplicar ao conjunto todo
Aplicado a toda la prenda|Applied to the whole garment|Aplicado à peça inteira
Aplicado a todo el conjunto|Applied to the whole outfit|Aplicado ao conjunto todo
Ver cómo se teje|See how to make it|Ver como se faz
Detalles de crochet en esta prenda|Crochet details on this garment|Detalhes de crochê nesta peça
Esta prenda no admite ese detalle|This garment can't take that detail|Esta peça não aceita esse detalhe
Sin manga|Sleeveless|Sem manga
Corta|Short|Curta
Larga|Long|Longa
Corto|Short|Curto
Medio|Medium|Médio
Mostrar|Show|Mostrar
Ocultar|Hide|Ocultar
Quitar|Remove|Tirar
Cuerpo|Body|Corpo
Falda|Skirt|Saia
Piernas|Legs|Pernas
Pierna|Leg|Perna
Cintura|Waist|Cintura
Mangas|Sleeves|Mangas
Manga|Sleeve|Manga
Puños|Cuffs|Punhos
Puño|Cuff|Punho
Cuello|Collar|Gola
Dobladillo|Hem|Barra
Ruedo|Hem|Barra
Pretina|Waistband|Cós
Panel|Panel|Painel
Canesú|Yoke|Pala
Canesú de espalda|Back yoke|Pala das costas
Canesú (delantero y espalda)|Yoke (front and back)|Pala (frente e costas)
Delantero y espalda|Front and back|Frente e costas
Entredós|Lace insert|Entremeio
Franja de cintura|Waist band|Faixa da cintura
Tira de unión|Joining strip|Tira de união
Tira de unión en la sisa|Armhole joining strip|Tira de união na cava
Franja|Band|Faixa
Delantero|Front|Frente
Manga izquierda|Left sleeve|Manga esquerda
Manga derecha|Right sleeve|Manga direita
Panel delantero|Front panel|Painel da frente
Panel trasero|Back panel|Painel de trás
Delantero izquierdo|Left front|Frente esquerda
Delantero derecho|Right front|Frente direita
Trasero izquierdo|Left back|Traseira esquerda
Trasero derecho|Right back|Traseira direita
Frente izquierdo|Left front|Frente esquerda
Frente derecho|Right front|Frente direita
Capa delantera|Front cape|Capa da frente
Capa trasera|Back cape|Capa de trás
Popelina de algodón|Cotton poplin|Popeline de algodão
Seda georgette|Silk georgette|Seda georgette
Lino|Linen|Linho
Jean|Denim|Jeans
Tafetá de poliéster|Polyester taffeta|Tafetá de poliéster
Encaje de flores|Floral lace|Renda de flores
Encaje de flores con forro|Lined floral lace|Renda de flores com forro
Encaje de carpetitas|Doily lace|Renda de toalhinhas
Encaje de carpetitas con forro|Lined doily lace|Renda de toalhinhas com forro
Cuero vegetal|Vegan leather|Couro vegetal
Terciopelo|Velvet|Veludo
Rayas finas|Thin stripes|Listras finas
Vichy|Gingham|Vichy
Gasa / muselina|Chiffon / muslin|Chiffon / musselina
Tul|Tulle|Tule
Punto bajo|Single crochet|Ponto baixo
Punto en V|V stitch|Ponto em V
Malla|Mesh|Rede
Granny square|Granny square|Granny square
Flores|Flowers|Flores
Abanico|Fan|Leque
Felpa de hilo|Loop pile|Pelúcia de fio
Motivos de crochet|Crochet motifs|Motivos de crochê
Encaje, lentejuelas y más|Lace, sequins and more|Renda, paetês e mais
Aplique elegido|Selected appliqué|Aplique escolhido
Nuevo aplique|New appliqué|Novo aplique
Flor|Flower|Flor
Margarita|Daisy|Margarida
Corazón|Heart|Coração
Estrella|Star|Estrela
Mariposa|Butterfly|Borboleta
Moño|Bow|Laço
Hoja|Leaf|Folha
Nube|Cloud|Nuvem
Cuadrado granny|Granny square|Quadrado granny
Botón|Button|Botão
Pompón|Pompom|Pompom
Encaje redondo|Round lace|Renda redonda
Banda de encaje|Lace band|Faixa de renda
Lentejuelas|Sequins|Paetês
Lentej. corazón|Sequin heart|Paetê coração
Lentej. estrella|Sequin star|Paetê estrela
Perlas|Pearls|Pérolas
Hilera de perlas|Row of pearls|Fileira de pérolas
Gema / strass|Gem / rhinestone|Gema / strass
Flecos|Fringe|Franjas
Bolsillo parche|Patch pocket|Bolso chapado
Centro|Center|Centro
Vuelta 3|Round 3|Carreira 3
Tamaño|Size|Tamanho
Giro|Rotation|Giro
Altura|Height|Altura
Detalle|Detail|Detalhe
Colocar en la prenda|Place on the garment|Colocar na peça
Hacé clic en la prenda…|Click on the garment…|Clique na peça…
Hacé clic sobre la prenda 3D para colocarlo|Click on the 3D garment to place it|Clique na peça 3D para colocar
Hacé clic donde querés el duplicado|Click where you want the copy|Clique onde quer a cópia
Mover (luego clic en la prenda)|Move (then click the garment)|Mover (depois clique na peça)
Duplicar|Duplicate|Duplicar
Eliminar|Delete|Excluir
Dejar de editar|Stop editing|Parar de editar
Aplique eliminado|Appliqué deleted|Aplique excluído
Aplique ajustado|Appliqué adjusted|Aplique ajustado
Los apliques van sobre prendas 3D reales|Appliqués go on real 3D garments|Os apliques vão em peças 3D reais
Ahora tocá la prenda donde lo querés.|Now tap the garment where you want it.|Agora toque na peça onde quiser.
Cambiá este aplique, o tocá otro en el maniquí.|Change this appliqué, or tap another on the mannequin.|Mude este aplique, ou toque em outro no manequim.
Elegí un motivo y después tocá la prenda donde lo querés.|Choose a motif, then tap the garment where you want it.|Escolha um motivo e depois toque na peça onde quiser.
Collar de perlas|Pearl necklace|Colar de pérolas
Cinturón|Belt|Cinto
Aros|Earrings|Brincos
Sombrero|Hat|Chapéu
Diadema|Headband|Tiara
Bufanda|Scarf|Cachecol
Bolso de mano|Handbag|Bolsa de mão
Pulseras|Bracelets|Pulseiras
Anteojos|Glasses|Óculos
Aros de perla|Pearl earrings|Brincos de pérola
Suelto con ondas|Loose waves|Solto com ondas
De frente|Facing front|De frente
Serena|Serene|Serena
Recogido vintage|Vintage updo|Preso vintage
Largo con ondas|Long and wavy|Longo com ondas
Corto carré|Short bob, curled under|Chanel curto
Gris azulado|Blue grey|Cinza azulado
Tocá un accesorio para ponerlo o sacarlo. Siguen al cuerpo cuando cambiás la pose. Si algo queda adentro de la prenda, subí el tamaño o la altura.|Tap an accessory to add or remove it. If something ends up inside the garment, raise its size or height.|Toque em um acessório para pôr ou tirar. Se algo ficar dentro da peça, aumente o tamanho ou a altura.
Poses|Poses|Poses
Expresión|Expression|Expressão
Movimiento natural: activado|Natural movement: on|Movimento natural: ativado
Movimiento natural: apagado|Natural movement: off|Movimento natural: desligado
Mover una articulación|Move a joint|Mover uma articulação
Flexión (adelante / atrás)|Bend (forward / back)|Flexão (frente / trás)
Lateral|Sideways|Lateral
Elige una pose y ajusta cada articulación. Las prendas siguen al cuerpo.|Choose a pose and adjust each joint. Garments follow the body.|Escolha uma pose e ajuste cada articulação. As peças seguem o corpo.
Pose aplicada|Pose applied|Pose aplicada
Cabeza|Head|Cabeça
Torso alto|Upper torso|Torso alto
Torso medio|Middle torso|Torso médio
Cadera|Hip|Quadril
Busto|Bust|Busto
Cara|Face|Rosto
Intensidad de los rasgos|Feature intensity|Intensidade dos traços
Color de ojos|Eye color|Cor dos olhos
Tono de piel|Skin tone|Tom de pele
Peinado|Hairstyle|Penteado
Recogido|Updo|Preso
Sin pelo|No hair|Sem cabelo
Color de cabello|Hair color|Cor do cabelo
Bloque base|Basic block|Bloco base
Bloque base (recto)|Basic block (straight)|Bloco base (reto)
Este modelo|This model|Este modelo
Molde tipo|Standard pattern|Molde padrão
Molde tipo (FreeSewing)|Standard pattern (FreeSewing)|Molde padrão (FreeSewing)
Más opciones y descarga|More options and download|Mais opções e download
Remera|T-shirt|Camiseta
Musculosa|Tank top|Regata
Suéter|Sweater|Suéter
Pollera tubo|Pencil skirt|Saia lápis
Pollera circular|Circle skirt|Saia godê
Pantalón|Trousers|Calça
Camisa|Shirt|Camisa
Abrigo|Coat|Casaco
Talle|Size|Tamanho
Margen de costura (1 cm)|Seam allowance (1 cm)|Margem de costura (1 cm)
Puntos / 10 cm|Stitches / 10 cm|Pontos / 10 cm
Vueltas / 10 cm|Rows / 10 cm|Carreiras / 10 cm
Descargar SVG a escala|Download SVG to scale|Baixar SVG em escala
Material de las piezas|Material of the pieces|Material das partes
Todo tela|All fabric|Tudo tecido
Todo crochet|All crochet|Tudo crochê
o toca cada pieza para alternar tela / crochet|or tap each piece to switch fabric / crochet|ou toque em cada parte para alternar tecido / crochê
Moldes de costura a medida (FreeSewing). Elige la prenda y el talle: las piezas se dibujan a escala real, en centímetros.|Made-to-measure sewing patterns (FreeSewing). Choose the garment and size: pieces are drawn to real scale, in centimeters.|Moldes de costura sob medida (FreeSewing). Escolha a peça e o tamanho: as partes são desenhadas em escala real, em centímetros.
Pieza|Piece|Parte
Ancho × alto (cm)|Width × height (cm)|Largura × altura (cm)
Material (clic en la pieza también)|Material (or click the piece)|Material (ou clique na parte)
Crochet (puntos × vueltas)|Crochet (stitches × rows)|Crochê (pontos × carreiras)
Patrón de crochet|Crochet pattern (in Spanish)|Receita de crochê (em espanhol)
Descargar patrón (.txt)|Download pattern (.txt)|Baixar receita (.txt)
Prenda|Garment|Peça
Escote|Neckline|Decote
Tirantes|Straps|Alças
Forma|Shape|Forma
Silueta|Silhouette|Silhueta
Holgura|Ease|Folga
Top / remera|Top / T-shirt|Top / camiseta
Vestido|Dress|Vestido
Pollera|Skirt|Saia
Redondo|Round|Redondo
En V|V-neck|Em V
Cuadrado|Square|Quadrado
Barco|Boat|Canoa
Sin tirantes|Strapless|Sem alças
Finos|Thin|Finas
Medios|Medium|Médias
Anchos (hombro)|Wide (shoulder)|Largas (ombro)
Corto (crop)|Cropped|Curto (cropped)
Rodilla|Knee|Joelho
Entallado|Fitted|Acinturado
Recto|Straight|Reto
Recta|Straight|Reta
Trapecio|A-line|Trapézio
Línea A|A-line|Linha A
Circular|Circle|Godê
Ajustado|Fitted|Justo
Ajustada|Fitted|Justa
Ancho|Wide|Largo
Holgada|Loose|Solta
Top corto|Crop top|Top curto
Chaleco|Vest|Colete
Pollera midi|Midi skirt|Saia midi
Pantalón acampanado|Flared trousers|Calça flare
Capa con volumen|Full cape|Capa volumosa
Suéter oversize|Oversized sweater|Suéter oversized
Blusa mangas amplias|Wide-sleeve blouse|Blusa de mangas amplas
Vestido evasé|A-line dress|Vestido evasê
Cárdigan largo|Long cardigan|Cardigã longo
Minipollera|Miniskirt|Minissaia
Pantalón palazzo|Palazzo trousers|Calça pantalona
Vestido camisola de vuelo|Full camisole dress|Vestido camisola rodado
Vestido halter midi|Midi halter dress|Vestido frente única midi
Vestido halter corto|Short halter dress|Vestido frente única curto
Vestido recto|Shift dress|Vestido reto
Vestido strapless con volados|Strapless ruffle dress|Vestido tomara que caia com babados
Vestido corpiño con volado|Bodice dress with ruffle|Vestido corpete com babado
Vestido largo acampanado|Long flared dress|Vestido longo flare
Vestido charlestón|Flapper dress|Vestido charleston
Kimono|Kimono|Quimono
Pollera larga de vuelo|Long full skirt|Saia longa rodada
Pollera con volado de encaje|Skirt with lace ruffle|Saia com babado de renda
Pollera escalonada|Tiered skirt|Saia em camadas
Minipollera escalonada|Tiered miniskirt|Minissaia em camadas
Minipollera lisa|Plain miniskirt|Minissaia lisa
Minipollera 2|Miniskirt 2|Minissaia 2
Suéter de pescador|Fisherman sweater|Suéter de pescador
Top halter cuello alto|High-neck halter top|Top frente única gola alta
Camisola|Camisole|Camisola
Musculosa con ojal|Keyhole tank top|Regata com gota
Top corpiño|Bodice top|Top corpete
Remera básica|Basic T-shirt|Camiseta básica
Top tubo|Tube top|Top faixa
Pantalón harem|Harem pants|Calça saruel
Pantalón de lana|Wool trousers|Calça de lã
Pantalón disco ajustado|Skinny disco pants|Calça disco justa
Pantalón de vestir|Dress trousers|Calça social
Jean ajustado|Skinny jeans|Jeans justo
Remera simple|Plain T-shirt|Camiseta simples
Camisa rayada|Striped top|Blusa listrada
Blusa con cordones|Lace-up blouse|Blusa com cordões
Top hombros descubiertos|Off-shoulder top|Top ombro a ombro
Suéter gastado|Worn sweater|Suéter surrado
Suéter tejido 1|Knitted sweater 1|Suéter de tricô 1
Suéter tejido 2|Knitted sweater 2|Suéter de tricô 2
Lusekofta nórdica|Nordic lusekofta|Lusekofta nórdica
Cárdigan largo abierto|Long open cardigan|Cardigã longo aberto
Pollera asimétrica|Asymmetric skirt|Saia assimétrica
Minipollera disco|Disco miniskirt|Minissaia disco
Minipollera plisada|Pleated miniskirt|Minissaia plissada
Minipollera negra|Black miniskirt|Minissaia preta
Pollera de jean|Denim skirt|Saia jeans
Pollera retro de lunares|Retro polka dot skirt|Saia retrô de bolinhas
Pollera étnica|Ethnic skirt|Saia étnica
Pollera María|Maria skirt|Saia Maria
Top disco|Disco top|Top disco
Top mariposa|Butterfly top|Top borboleta
Blusa campesina con volados|Peasant blouse with ruffles|Blusa camponesa com babados
Musculosa básica|Basic tank top|Regata básica
Crop top cuello alto|High-neck crop top|Cropped gola alta
Top retro|Retro top|Top retrô
Crop top sin mangas|Sleeveless crop top|Cropped sem mangas
Camisa sin mangas|Sleeveless shirt|Camisa sem mangas
Top de tiritas|Spaghetti strap top|Top de alcinhas
Top tubo liso|Plain tube top|Top faixa liso
Top escote en V|V-neck top|Top decote em V
Túnica asimétrica con faja|Asymmetric tunic with sash|Túnica assimétrica com faixa
Remera camuflada|Camo tee|Camiseta camuflada
Botines|Ankle boots|Botinhas
Ballerinas|Ballet flats|Sapatilhas
Ballerinas con flores|Ballet flats with flowers|Sapatilhas com flores
Botas altas 1|High boots 1|Botas altas 1
Botas altas 2|High boots 2|Botas altas 2
Botas altas 3|High boots 3|Botas altas 3
Botas sobre la rodilla|Over-the-knee boots|Botas acima do joelho
Vestido griego 1|Greek dress 1|Vestido grego 1
Vestido halter a la rodilla|Knee-length halter dress|Vestido frente única no joelho
Vestido de ballet (cisne)|Ballet dress (swan)|Vestido de balé (cisne)
Vestido recto manga corta|Short-sleeve shift dress|Vestido reto manga curta
Vestido turquesa escote V|Turquoise V-neck dress|Vestido turquesa decote V
Vestido negro cuello alto|Black high-neck dress|Vestido preto gola alta
Vestido largo violeta bordado|Long purple embroidered dress|Vestido longo roxo bordado
Vestido escote profundo|Plunge neck dress|Vestido decote profundo
Vestido ajedrez|Checkerboard dress|Vestido xadrez
Vestido coral|Coral dress|Vestido coral
Vestido negro manga larga|Black long-sleeve dress|Vestido preto manga longa
Vestido largo con abertura|Long dress with slit|Vestido longo com fenda
Vestido tweed|Tweed dress|Vestido tweed
Vestido de gala|Evening gown|Vestido de gala
Vestido de patinaje|Figure skating dress|Vestido de patinação
Vestido medieval|Medieval dress|Vestido medieval
Qipao|Qipao|Qipao
Vestido tubo|Tube dress|Vestido tubinho
Abrigo largo|Long coat|Casaco longo
Traje cruzado|Double-breasted suit|Terno transpassado
Traje sastre|Tailored suit|Tailleur`;
  // Textos con una parte variable: [expresión, inglés, portugués]
  var FRASES = [
    [/^Aplicando a:\s*$/, "Applying to:", "Aplicando em:"],
    [/^Zona de (.+)$/, "Part of $1", "Parte de $1"],
    [/^Punto aplicado: (.+)$/, "Stitch applied: $1", "Ponto aplicado: $1"],
    [/^Tela aplicada: (.+)$/, "Fabric applied: $1", "Tecido aplicado: $1"],
    [/^Diseño puesto: (.+)$/, "Design added: $1", "Design colocado: $1"],
    [/^Combinación aplicada: (.+)$/, "Combination applied: $1", "Combinação aplicada: $1"],
    [/^Cortar (\S+) × (\S+) cm, con 1 cm de costura\.$/, "Cut $1 × $2 cm, with a 1 cm seam allowance.", "Cortar $1 × $2 cm, com 1 cm de costura."],
    [/^Montar\s*$/, "Chain", "Fazer"],
    [/^(\d+) cadenas$/, "$1", "$1 correntinhas"],
    [/^\((\d+) repeticiones\) más las de giro y tejer$/, "($1 repeats) plus the turning chains and work", "($1 repetições) mais as de virar e tecer"],
    [/^más las de giro y tejer$/, "plus the turning chains and work", "mais as de virar e tecer"],
    [/^Múltiplo de (.+)$/, "Multiple of $1", "Múltiplo de $1"],
    [/^(\d+) vueltas$/, "$1 rows", "$1 carreiras"],
    [/^En este conjunto \((\d+)\)$/, "In this outfit ($1)", "Neste conjunto ($1)"],
    [/^Pusiste: (.+), en lugar de (.+)$/, "Added: $1, instead of $2", "Colocada: $1, no lugar de $2"],
    [/^Pusiste: (.+)$/, "Added: $1", "Colocada: $1"],
    [/^Quitaste: (.+)$/, "Removed: $1", "Retirada: $1"],
    [/^Las prendas con foto son modelos.*CC-BY de (.+)\.$/, "Garments with a photo are real 3D models from the MakeHuman community. Licenses: CC0, and CC-BY by $1.", "As peças com foto são modelos 3D reais da comunidade MakeHuman. Licenças: CC0, e CC-BY de $1."],
  ];
  var i = idioma === "en" ? 1 : 2;
  var dic = {};
  LISTA.split("\n").forEach(function (l) {
    var p = l.split("|");
    dic[p[0]] = p[i];
  });
  function traducir(t) {
    var limpio = t.trim();
    if (!limpio) return t;
    var r = Object.prototype.hasOwnProperty.call(dic, limpio) ? dic[limpio] : null;
    for (var n = 0; r === null && n < FRASES.length; n++)
      if (FRASES[n][0].test(limpio)) r = limpio.replace(FRASES[n][0], function () {
        var g = arguments;
        return FRASES[n][i].replace(/\$(\d)/g, function (_, k) { return dic[g[k]] || g[k]; });
      });
    if (r === null && limpio.indexOf("✓ ") === 0) r = "✓ " + traducir(limpio.slice(2));
    if (r === null && limpio.indexOf(", ") > 0 && limpio.split(", ").every(function (x) { return dic[x]; })) r = limpio.split(", ").map(function (x) { return dic[x]; }).join(", ");
    // "Prenda · pieza", "En uso · 3" y parecidos: se traduce cada parte
    if (r === null && limpio.indexOf(" · ") > 0) r = limpio.split(" · ").map(function (x) { return dic[x] || x; }).join(" · ");
    return r === null || r === limpio ? t : t.replace(limpio, function () { return r; });
  }
  window.traducir = traducir;
  var ATR = ["title", "aria-label", "placeholder", "label"];
  function recorrer(n) {
    if (n.nodeType === 3) {
      var v = traducir(n.nodeValue);
      if (v !== n.nodeValue) n.nodeValue = v;
      return;
    }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName)) return;
    ATR.forEach(function (a) {
      var t = n.getAttribute(a);
      if (t) {
        var w = traducir(t);
        if (w !== t) n.setAttribute(a, w);
      }
    });
    for (var h = n.firstChild; h; h = h.nextSibling) recorrer(h);
  }
  new MutationObserver(function (l) {
    l.forEach(function (m) {
      if (m.type === "characterData") recorrer(m.target);
      else m.addedNodes.forEach(recorrer);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();
