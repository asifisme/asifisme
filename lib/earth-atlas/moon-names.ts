/**
 * Named places on the Moon, largest first: name | kind | diameter in km |
 * latitude | longitude. Kinds: s sea, c crater, m mountain, v valley, ridge or
 * scarp, a named by astronauts at their landing site.
 *
 * From the Gazetteer of Planetary Nomenclature (IAU, USGS Astrogeology), read
 * on 2026-12-26. Craters under 20 km and lettered satellites are left out.
 * Loaded only when a visitor reaches the Moon.
 */
export const MOON_NAMES = `
Oceanus Procellarum|s|2592|20.67|-56.68
Mare Frigoris|s|1446|57.59|-0.01
Mare Imbrium|s|1146|34.72|-14.91
Mare Australe|s|997|-47.77|91.99
Montes Cordillera|m|964|-19.44|-94.93
Mare Tranquillitatis|s|876|8.35|30.83
Mare Fecunditatis|s|840|-7.83|53.67
Mare Nubium|s|714|-20.59|-17.29
Montes Rook|m|682|-19.49|-94.95
Mare Serenitatis|s|674|27.29|18.36
Vallis Snellius|v|640|-30.93|57.84
Montes Apenninus|m|600|19.87|0.03
Mare Crisium|s|556|16.18|59.10
Rupes Altai|v|545|-24.32|23.12
Hertzsprung|c|536|1.37|-128.66
Apollo|c|524|-35.69|-151.48
Mare Insularum|s|512|7.79|-30.64
Vallis Rheita|v|509|-42.51|51.65
Vallis Planck|v|503|-57.26|126.16
Catena Michelson (GIRD)|v|451|-0.44|-113.58
Montes Caucasus|m|444|37.52|9.93
Lacus Somniorum|s|425|37.56|30.80
Korolev|c|423|-4.19|-157.41
Montes Jura|m|421|47.49|-36.11
Mare Humorum|s|420|-24.48|-38.57
Rimae Sirsalis|v|405|-15.01|-61.36
Montes Haemus|m|385|17.11|12.03
Lacus Veris|s|383|-16.48|-85.91
Lorentz|c|378|34.59|-97.19
Mare Smythii|s|374|-1.71|87.05
Dorsum Buckland|v|369|19.43|14.30
Mare Marginis|s|358|12.70|86.52
Mare Cognitum|s|350|-10.53|-22.31
Poincaré|c|346|-56.86|163.99
Mare Nectaris|s|339|-15.19|34.60
Harkhebi|c|337|40.87|98.74
Montes Alpes|m|334|48.36|-0.58
Montes Carpatus|m|334|14.57|-23.62
Birkhoff|c|330|58.45|-145.65
Rima Brayley|v|327|22.30|-36.35
Mendeleev|c|325|5.38|141.17
Rimae Pettit|v|320|-25.22|-93.63
Planck|c|319|-57.27|135.34
Sinus Aestuum|s|316|12.10|-8.34
Schrödinger|c|316|-74.73|132.93
Vallis Schrödinger|v|302|-66.52|104.88
Bailly|c|301|-66.82|-68.90
Palus Epidemiarum|s|300|-32.00|-27.54
Dorsum Oppel|v|298|19.31|52.09
Mare Orientale|s|294|-19.87|-94.67
Vallis Bouvard|v|288|-38.45|-82.32
Sinus Medii|s|287|1.63|1.03
Rima Marius|v|284|16.37|-49.54
Mare Ingenii|s|282|-33.25|164.83
Rima Sharp|v|277|46.02|-50.36
Mare Moscoviense|s|276|27.28|148.12
Rimae Hippalus|v|266|-25.60|-29.36
Gagarin|c|262|-19.66|149.35
Dorsa Ewing|v|262|-11.06|-38.31
Milne|c|260|-31.00|112.78
Rimae Hase|v|257|-34.71|67.78
Rima Hesiodus|v|251|-30.54|-21.85
Montes Pyrenaeus|m|251|-14.05|41.51
Rimae Kopff|v|250|-14.68|-88.10
Rimae Riccioli|v|250|-1.52|-73.07
Sinus Iridum|s|249|45.01|-31.67
Rima Ariadaeus|v|247|6.48|13.44
Mare Undarum|s|245|7.49|68.66
Rima Draper|v|244|17.37|-25.37
Mare Vaporum|s|242|13.20|4.09
Fermi|c|241|-19.61|123.24
Van de Graaff|c|240|-27.04|172.01
Rimae Mersenius|v|240|-20.69|-46.53
Leibnitz|c|237|-38.24|179.35
Grimaldi|c|235|-5.38|-68.36
Catena Kurchatov|v|235|37.25|136.60
d'Alembert|c|234|51.07|164.89
Rimae Bode|v|233|9.54|-3.22
Pasteur|c|233|-11.58|104.91
Catena Lucretius (RNII)|v|232|-4.03|-126.45
Galois|c|232|-13.94|-152.99
Mare Humboldtianum|s|231|56.92|81.54
Clavius|c|231|-58.62|-14.73
Deslandres|c|227|-32.55|-5.57
Rimae Gutenberg|v|223|-4.42|36.42
Campbell|c|222|45.57|152.91
Rima Cardanus|v|222|11.32|-71.14
Dorsa Smirnov|v|222|26.41|25.53
Catena Sumner|v|221|37.89|111.91
Sinus Asperitatis|s|219|-5.41|27.49
Dorsa Geikie|v|218|-4.21|52.83
Landau|c|218|42.16|-119.34
Bel'kovich|c|215|61.53|90.15
Rimae Archimedes|v|215|26.34|-4.53
Dorsa Harker|v|213|13.79|63.65
Poczobutt|c|212|57.27|-99.23
Schickard|c|212|-44.38|-55.11
Schwarzschild|c|211|70.08|121.57
Rimae Parry|v|210|-8.07|-16.52
Catena Abulfeda|v|210|-16.59|16.70
Vallis Baade|v|207|-45.55|-77.23
Lacus Temporis|s|205|46.77|56.21
Rima Hyginus|v|204|7.62|6.77
Rima Diophantus|v|202|28.70|-33.67
Oppenheimer|c|201|-35.32|-166.03
Janssen|c|201|-44.96|40.82
Catena Leuschner (GDL)|v|200|5.07|-111.30
Rimae Hypatia|v|200|-0.34|22.78
Rimae Triesnecker|v|200|5.10|4.83
Humboldt|c|199|-27.02|80.96
Lacus Excellentiae|s|198|-35.65|-43.58
Lacus Autumni|s|196|-11.82|-83.17
Dorsum Zirkel|v|195|29.55|-24.82
Sinus Roris|s|195|50.26|-50.86
Dorsa Burnet|v|195|26.18|-56.78
Montes Riphaeus|m|190|-7.48|-27.60
Rimae Goclenius|v|190|-7.84|42.88
Sinus Amoris|s|189|19.92|37.29
Dorsa Tetyaev|v|188|20.03|64.06
Zeeman|c|187|-75.07|-135.06
Von Kármán|c|186|-44.45|176.25
Rima Galilaei|v|186|12.91|-59.20
Vallis Schröteri|v|185|26.16|-51.58
Tsiolkovskiy|c|184|-20.38|128.97
Petavius|c|184|-25.39|60.78
Dorsum Von Cotta|v|183|23.60|11.95
Mandel'shtam|c|182|5.70|162.39
Einstein|c|181|16.60|-88.65
Palus Putredinis|s|180|27.36|0.00
Dorsa Lister|v|180|19.76|23.52
Rimae Herigonius|v|180|-13.92|-36.75
Rimae Hevelius|v|180|0.81|-66.38
Rimae Plato|v|180|50.88|-3.02
Fabry|c|179|43.07|100.68
Schiller|c|179|-51.72|-39.78
Chebyshev|c|179|-34.01|-132.88
Rimae Aristarchus|v|175|27.52|-47.25
Mach|c|175|18.13|-149.24
Hilbert|c|173|-17.87|108.32
Joliot|c|173|25.79|93.39
Vertregt|c|173|-19.30|171.12
Gauss|c|171|36.01|79.08
W. Bond|c|171|65.41|3.52
Rimae Darwin|v|170|-19.84|-66.66
Rupes Cauchy|v|170|9.31|37.08
Rima Cauchy|v|167|10.42|38.07
Rima G. Bond|v|167|32.86|35.25
Montes Taurus|m|166|27.32|40.34
Rowland|c|166|56.98|-162.48
Rimae Littrow|v|165|22.47|30.47
Compton|c|165|55.86|104.05
Heaviside|c|164|-10.44|166.77
Struve|c|164|23.41|-76.65
Palus Somni|s|163|13.69|44.72
Hausen|c|163|-65.11|-88.49
Richardson|c|163|30.93|99.89
Drygalski|c|162|-79.57|-87.18
Catena Humboldt|v|162|-21.98|84.70
Lagrange|c|162|-32.60|-71.45
Rimae Grimaldi|v|162|-6.18|-63.90
Lippmann|c|160|-55.43|-114.32
Tsander (Zander)|c|160|5.39|-149.69
Montes Agricola|m|160|29.06|-54.07
Sinus Concordiae|s|159|10.98|42.47
Lacus Mortis|s|159|45.13|27.32
Keeler|c|158|-9.78|161.78
Ashbrook|c|158|-81.10|-110.57
Rima Sheepshanks|v|157|58.28|23.69
Hedin|c|157|2.87|-76.57
Rima Suess|v|156|6.62|-47.14
Riccioli|c|156|-2.90|-74.42
Maginus|c|156|-50.03|-5.98
Vallis Alpes|v|155|49.21|3.63
J. Herschel|c|154|62.31|-41.86
Ptolemaeus|c|154|-9.16|-1.84
Lacus Timoris|s|154|-39.42|-27.95
Roche|c|153|-42.37|136.54
Rimae Repsold|v|152|50.74|-80.46
Sommerfeld|c|151|64.83|-161.54
Lyot|c|151|-50.47|84.80
Catena Gregory|v|148|-0.59|129.80
Fersman|c|148|17.90|-126.06
Dorsum Heim|v|147|32.20|-29.83
Babbage|c|147|59.56|-57.38
Montes Archimedes|m|147|25.39|-5.25
Mare Anguis|s|146|22.43|67.58
Jules Verne|c|146|-34.85|147.28
Longomontanus|c|145|-49.55|-21.88
Blackett|c|145|-37.55|-115.84
Hirayama|c|145|-6.01|93.63
Vallis Inghirami|v|145|-43.95|-72.59
Rupes Liebig|v|145|-25.14|-45.92
Pythagoras|c|145|63.68|-62.98
Neper|c|144|8.76|84.58
Hipparchus|c|144|-5.36|4.91
Mare Spumans|s|143|1.30|65.30
Pavlov|c|143|-28.28|142.40
Dorsa Mawson|v|143|-7.77|52.48
Vendelinus|c|141|-16.46|61.55
Rima Milichius|v|141|8.03|-32.87
Rimae Daniell|v|140|37.53|24.33
Mendel|c|140|-48.83|-109.86
Fowler|c|140|42.59|-145.27
Catena Sylvester|v|139|79.99|-83.12
Dorsa Whiston|v|139|29.77|-56.96
Curie|c|139|-23.05|92.28
Antoniadi|c|138|-69.30|-173.06
Abel|c|137|-34.63|85.78
Minnaert|c|137|-67.54|178.57
Brianchon|c|137|74.75|-88.36
Balmer|c|136|-20.27|70.22
De La Rue|c|135|59.02|52.84
Furnerius|c|135|-36.00|60.54
Walther|c|134|-33.25|0.62
Mee|c|134|-43.63|-35.19
Rima Bradley|v|134|24.17|-0.60
Hecataeus|c|134|-22.06|79.68
Rupes Mercator|v|132|-30.21|-22.84
Nam Byeong-Cheol|c|132|-14.66|-123.41
Langrenus|c|132|-8.86|61.04
Catena Artamonov|v|131|26.09|105.77
Albategnius|c|131|-11.24|4.01
Cleomedes|c|131|27.60|55.50
Rimae Sosigenes|v|130|8.08|18.72
Rimae Zupus|v|130|-15.46|-53.76
Stöfler|c|130|-41.24|5.93
Avogadro|c|130|63.21|165.36
Stebbins|c|130|64.36|-142.64
Aitken|c|130|-16.44|172.96
Dorsa Cato|v|129|0.21|47.70
Röntgen|c|128|32.88|-91.42
Boussingault|c|128|-70.21|53.73
Poynting|c|128|17.50|-133.38
Paschen|c|127|-14.06|-140.53
Szilard|c|127|33.71|105.78
Debye|c|127|49.43|-176.03
Dorsa Aldrovandi|v|127|23.61|28.65
Sinus Successus|s|127|1.12|58.52
Regiomontanus|c|127|-28.28|-1.09
Fleming|c|126|14.91|109.28
Carnot|c|126|52.09|-144.20
Zwicky|c|126|-16.17|167.64
Sklodowska|c|126|-18.04|96.15
Le Gentil|c|125|-74.27|-76.02
Catena Mendeleev|v|125|6.63|139.22
Rima Agricola|v|125|29.25|-53.42
Leeuwenhoek|c|125|-29.28|-178.87
Meton|c|125|73.57|19.63
Dorsum Grabau|v|124|29.76|-14.19
Chaplygin|c|123|-5.76|150.24
Michelson|c|123|6.72|-121.55
Weyl|c|123|15.97|-120.53
Lacus Solitudinis|s|123|-27.52|103.88
Messala|c|122|39.31|60.06
Darwin|c|122|-19.93|-69.21
Lacus Bonitatis|s|122|23.18|44.32
Endymion|c|122|53.61|56.48
Hildegard|c|122|-51.68|127.74
Demonax|c|122|-78.09|59.36
Lebedev|c|122|-46.80|107.89
Nernst|c|122|35.57|-94.64
Klaproth|c|121|-69.85|-26.26
Orontius|c|121|-40.37|-3.96
Fracastorius|c|121|-21.36|33.07
Rima Mairan|v|121|38.28|-46.83
Eddington|c|120|21.50|-72.02
Rimae Janssen|v|120|-45.80|39.26
Brouwer|c|120|-35.82|-124.75
Sinus Lunicus|s|119|32.36|-1.85
South|c|119|57.58|-50.94
Riemann|c|118|39.38|87.18
Letronne|c|118|-10.50|-42.49
Xenophanes|c|118|57.49|-82.01
Thomson|c|117|-32.32|166.04
Volta|c|117|53.90|-84.77
Nansen|c|117|81.17|95.38
Rima Hadley|v|116|25.72|3.15
Kästner|c|116|-6.90|78.94
Rupes Recta|v|116|-21.67|-7.70
Barnard|c|116|-29.79|85.95
Maurolycus|c|115|-41.77|13.92
Goldschmidt|c|115|73.04|-3.37
Phocylides|c|115|-52.79|-57.31
Purbach|c|115|-25.51|-2.03
Lamarck|c|115|-23.12|-70.06
Emden|c|115|62.76|-176.51
Moretus|c|114|-70.63|-5.95
Plaskett|c|114|81.63|176.71
Mons Song|m|114|-43.64|-153.37
Gamow|c|114|65.29|144.65
Hevelius|c|114|2.20|-67.46
Rayleigh|c|114|29.12|89.45
Kovalevskaya|c|114|30.86|-129.44
Hommel|c|114|-54.74|32.93
Wiener|c|113|40.90|146.51
Van der Waals|c|113|-43.56|119.98
Dorsa Barlow|v|113|14.04|30.57
Stefan|c|112|46.33|-108.77
Rimae Römer|v|112|26.98|34.86
Montes Teneriffe|m|112|47.89|-13.19
Sinus Honoris|s|112|11.72|17.87
Alden|c|111|-23.51|111.11
Gassendi|c|111|-17.55|-39.96
Kurchatov|c|111|38.30|141.74
Alphonsus|c|111|-13.39|-2.85
Vallis Palitzsch|v|110|-26.16|64.64
Helmholtz|c|110|-68.64|65.34
Scheiner|c|110|-60.35|-27.81
Rimae Gerard|v|110|45.54|-84.36
Rimae Petavius|v|110|-25.23|60.48
Charlier|c|110|36.22|-131.69
Sternfeld|c|110|-19.75|-142.27
Maxwell|c|109|29.90|98.53
H. G. Wells|c|109|40.84|122.63
Repsold|c|109|51.31|-78.41
Levi-Civita|c|108|-23.34|143.14
Pascal|c|108|74.36|-70.63
Ostwald|c|108|10.24|121.95
Scott|c|108|-82.35|48.52
Dorsum Scilla|v|108|32.34|-60.00
Minkowski|c|108|-56.13|-145.80
van't Hoff|c|107|61.75|-132.68
Fizeau|c|107|-58.19|-134.11
Vallis Capella|v|106|-7.39|35.04
Blancanus|c|106|-63.77|-21.63
Buffon|c|106|-40.64|-133.53
Numerov|c|105|-70.52|-162.20
Anderson|c|105|15.50|170.79
Rima Euler|v|105|21.08|-30.31
Langemak|c|105|-9.93|119.45
Phillips|c|104|-26.57|75.67
Fitzgerald|c|104|26.67|-172.14
Lamb|c|104|-42.67|100.94
Lundmark|c|103|-38.87|152.56
Wyld|c|103|-1.42|98.10
Russell|c|103|26.51|-75.55
Saha|c|103|-1.69|103.04
Dorsum Azara|v|103|26.86|19.17
Dorsum Cloos|v|103|1.15|90.41
Lacus Doloris|s|103|16.80|8.61
Casatus|c|103|-72.70|-30.75
Seyfert|c|103|29.26|114.34
Piazzi|c|103|-36.16|-68.01
Bolyai|c|102|-33.85|126.12
Eötvös|c|102|-35.61|134.43
Doppler|c|102|-12.58|-159.84
Gärtner|c|102|59.24|34.76
Yablochkov|c|101|60.78|127.58
Fridman (Friedmann)|c|101|-12.48|-126.88
Wilhelm|c|101|-43.21|-20.94
Ventris|c|101|-4.77|157.97
Plato|c|101|51.62|-9.38
Dorsa Rubey|v|101|-9.88|-42.36
Pitatus|c|101|-29.88|-13.53
Gilbert|c|100|-3.19|76.16
Schuster|c|100|4.44|146.42
Rimae Chacornac|v|100|29.01|31.24
Rimae Plinius|v|100|17.05|23.14
Rimae Ramsden|v|100|-32.93|-31.32
Dorsum Arduino|v|100|24.77|-36.27
Seares|c|100|73.74|147.23
Larmor|c|99|31.85|-179.67
Curtius|c|99|-67.08|4.40
Banachiewicz|c|99|5.28|80.01
Paraskevopoulos|c|99|50.09|-150.34
Gerard|c|99|44.54|-80.51
Catharina|c|99|-17.98|23.55
Chrétien|c|99|-46.11|162.99
Theophilus|c|99|-11.45|26.28
Lacus Felicitatis|s|98|18.52|5.36
Guyot|c|98|11.63|117.12
Vavilov|c|98|-0.87|-138.77
Cyrillus|c|98|-13.29|24.07
Rimae Bürg|v|98|44.70|25.27
Kondratyuk|c|98|-15.33|115.80
Vestine|c|98|33.87|93.68
Sacrobosco|c|98|-23.75|16.64
Sikorsky|c|98|-65.89|103.65
Joule|c|98|27.15|-144.14
Schlesinger|c|97|47.12|-138.98
Mitra|c|97|17.76|-154.65
Neujmin|c|97|-26.68|125.17
Arzachel|c|97|-18.26|-1.93
Fra Mauro|c|97|-6.06|-16.97
von Békésy|c|96|51.92|126.73
Copernicus|c|96|9.62|-20.08
Manzinus|c|96|-67.51|26.37
Wegener|c|96|45.21|-113.81
Vallis Bohr|v|95|10.25|-88.86
Babcock|c|95|4.13|94.14
Pauli|c|95|-44.76|137.35
Dorsum Cayeux|v|95|0.76|51.22
Posidonius|c|95|31.88|29.99
Alexander|c|95|40.25|13.69
Koch|c|95|-42.13|150.33
Inghirami|c|95|-47.49|-68.95
Boguslawsky|c|95|-72.90|43.26
Parenago|c|95|25.88|-108.91
Vetchinkin|c|94|9.77|131.08
Kekulé|c|94|16.31|-138.47
Milanković|c|94|76.53|171.35
Rima Oppolzer|v|94|-1.53|1.28
Isaev|c|94|-17.57|147.49
Rimae Maclear|v|94|12.23|19.90
Millikan|c|94|46.76|121.52
Barrow|c|94|71.28|7.59
Berlage|c|94|-63.04|-163.61
Icarus|c|94|-5.49|-173.26
Lemaître|c|94|-61.36|-149.98
Daedalus|c|94|-5.83|179.40
Vasco da Gama|c|94|13.78|-83.94
Crommelin|c|93|-67.46|-147.95
Petzval|c|93|-62.73|-110.83
Goddard|c|93|15.15|89.13
Arnold|c|93|66.98|35.83
Parkhurst|c|93|-33.29|103.69
Shayn|c|93|32.52|172.42
Montes Harbinger|m|93|26.89|-41.29
Bose|c|93|-53.95|-169.36
Davisson|c|92|-37.93|-174.97
Cockcroft|c|92|31.09|-162.91
Papaleksi|c|92|10.15|163.95
Vernadskiy|c|92|23.11|130.43
Dorsa Argand|v|92|28.29|-40.34
Kibal'chich|c|92|2.72|-147.18
Rosenberger|c|92|-55.49|43.15
Langmuir|c|92|-35.85|-128.89
Gruemberger|c|91|-67.04|-10.30
Ansgarius|c|91|-12.92|79.72
Pontécoulant|c|91|-58.78|66.07
Karpinskiy|c|91|72.61|166.80
Lipskiy|c|91|-2.15|-179.38
Lomonosov|c|91|27.35|98.28
Hess|c|90|-54.47|174.19
Gerasimovich|c|90|-22.95|-123.42
Rima Archytas|v|90|53.63|3.00
Love|c|90|-6.33|129.17
Brenner|c|90|-39.09|39.11
Rimae Pitatus|v|90|-29.84|-13.62
Birmingham|c|90|65.12|-10.70
Robertson|c|90|21.84|-105.37
Coulomb|c|90|54.46|-115.00
Dorsum Termier|v|90|11.63|57.15
Rimae Apollonius|v|90|4.39|54.33
Baillaud|c|89|74.61|37.35
Roberts|c|89|70.66|-174.25
Vlacq|c|89|-53.39|38.69
Laue|c|89|28.29|-97.05
Moseley|c|89|20.95|-90.20
Lagalla|c|89|-44.48|-22.36
Perepelkin|c|89|-9.99|128.80
Vening Meinesz|c|89|-0.10|162.51
Chandler|c|89|43.65|171.76
McMath|c|89|16.63|-166.09
Gemma Frisius|c|89|-34.33|13.37
Lacus Gaudii|s|89|16.33|12.27
Pingré|c|88|-58.64|-73.95
Ibn Firnas|c|88|6.83|122.30
Spencer Jones|c|88|13.06|165.84
Atlas|c|88|46.74|44.38
Hopmann|c|88|-51.01|159.23
Berkner|c|88|25.13|-105.24
Piccolomini|c|88|-29.70|32.20
Aristoteles|c|88|50.24|17.32
Schlüter|c|88|-5.93|-83.39
Prandtl|c|88|-59.62|141.54
Hahn|c|87|31.22|73.55
Perrine|c|87|42.11|-127.95
Meitner|c|87|-10.87|113.10
Lobachevskiy|c|87|9.76|113.07
Vieta|c|87|-29.31|-56.53
Rimae Alphonsus|v|87|-13.40|-1.94
Rimae Menelaus|v|87|17.10|17.77
Wurzelbauer|c|87|-34.04|-16.06
Tikhomirov|c|86|24.20|161.33
Scaliger|c|86|-27.26|109.14
Lacus Aestatis|s|86|-14.83|-68.57
Bell|c|86|21.98|-96.53
Hayn|c|86|64.56|83.87
Rima Louville|v|86|47.61|-51.54
Snellius|c|86|-29.33|55.70
Rupes Kelvin|v|86|-28.03|-33.17
Paracelsus|c|86|-22.92|163.44
Schomberger|c|86|-76.64|24.69
Heraclitus|c|86|-49.31|6.42
Dorsum Cushman|v|86|1.42|49.19
Tycho|c|85|-43.30|-11.22
Cremona|c|85|67.24|-90.86
Desargues|c|85|70.25|-73.42
Julius Caesar|c|85|9.17|15.21
Wargentin|c|85|-49.53|-60.44
Dorsum Bucher|v|85|30.76|-39.55
Mezentsev|c|85|71.77|-129.64
Byrgius|c|84|-24.73|-65.38
Mersenius|c|84|-21.49|-49.34
Hale|c|84|-74.13|91.71
Neumayer|c|84|-71.16|70.92
Lamé|c|84|-14.76|64.56
Smoluchowski|c|84|60.22|-96.91
Wood|c|84|43.66|-121.83
Rocca|c|84|-12.89|-72.89
Tikhov|c|84|61.66|172.29
Ioffe|c|84|-14.38|-129.16
Newton|c|84|-76.52|-17.44
Maksutov|c|84|-40.75|-168.65
Metius|c|84|-40.42|43.37
Montgolfier|c|84|47.06|-160.08
Von Zeipel|c|83|42.19|-141.93
Lyman|c|83|-64.96|162.47
Montes Recti|m|83|48.30|-19.72
Lamont|c|83|5.14|23.32
Freundlich|c|83|25.00|170.89
Hertz|c|83|13.32|104.56
Mouchez|c|83|78.38|-26.82
Barocius|c|83|-44.98|16.81
Rabbi Levi|c|82|-34.78|23.46
Dorsa Dana|v|82|2.26|89.60
Alder|c|82|-48.63|-177.88
Hase|c|82|-29.37|62.68
Zhukovskiy|c|82|7.55|-167.28
Oresme|c|82|-42.61|169.22
Dellinger|c|82|-6.87|140.70
Geminus|c|82|34.42|56.66
Bridgman|c|82|43.39|136.98
Hubble|c|82|22.29|86.91
Sasserides|c|82|-39.28|-9.44
Birkeland|c|82|-30.17|174.01
Cabannes|c|81|-61.24|-170.21
Jeans|c|81|-55.58|91.51
Anaximenes|c|81|72.48|-44.98
Garavito|c|81|-47.21|156.78
Ley|c|81|42.11|154.84
Archimedes|c|81|29.72|-3.99
Dorsa Andrusov|v|81|-1.56|56.77
Catena Dziewulski|v|81|18.78|100.27
Komarov|c|80|24.59|152.25
Al-Biruni|c|80|18.07|92.62
La Pérouse|c|80|-10.67|76.28
Elvey|c|80|9.01|-100.64
Rimae Sulpicius Gallus|v|80|20.65|9.99
Olcott|c|80|20.57|117.79
Pitiscus|c|80|-50.61|30.57
Aliacensis|c|80|-30.60|5.13
Gauricus|c|80|-33.91|-12.74
Cyrano|c|80|-20.37|157.37
Hagecius|c|80|-59.92|46.63
Colombo|c|79|-15.26|46.02
Zagut|c|79|-31.94|21.89
Fabricius|c|79|-42.75|41.84
Kolhörster|c|79|10.79|-115.01
Gibbs|c|79|-18.37|84.27
Oken|c|79|-43.76|76.09
Coriolis|c|79|0.56|171.80
Hartwig|c|78|-6.14|-80.47
Olivier|c|78|58.72|138.44
Nasmyth|c|78|-50.49|-56.39
Frost|c|78|37.41|-118.90
Lacus Lenitatis|s|78|14.32|12.05
Legendre|c|78|-28.92|70.02
Rimae Posidonius|v|78|32.03|29.61
Rynin|c|78|46.78|-103.73
Chauvenet|c|78|-11.64|137.20
Ganswindt|c|78|-79.42|111.17
Klute|c|77|36.93|-141.76
Yamamoto|c|77|58.16|161.87
Schliemann|c|77|-1.99|155.12
Cuvier|c|77|-50.29|9.69
Bragg|c|77|42.33|-103.44
Montanari|c|77|-45.83|-20.76
Biela|c|77|-54.99|51.63
Petermann|c|77|74.35|67.89
Clairaut|c|77|-47.84|13.86
Houzeau|c|77|-17.25|-123.89
Chapman|c|77|50.09|-100.47
Galvani|c|77|49.51|-84.56
Esnault-Pelterie|c|77|47.41|-141.83
Beijerinck|c|77|-13.40|151.84
Lacus Spei|s|77|43.46|65.20
Mons Bradley|m|76|21.73|0.38
Mutus|c|76|-63.65|29.93
King|c|76|4.96|120.49
Flammarion|c|76|-3.33|-3.73
Trumpler|c|76|29.33|167.14
Dorsa Sorby|v|76|18.65|13.70
Nassau|c|76|-24.91|177.34
Cantor|c|76|38.04|118.69
Plummer|c|76|-24.62|-154.86
Backlund|c|75|-16.22|103.35
Licetus|c|75|-47.19|6.54
McLaughlin|c|75|47.01|-92.83
Berosus|c|75|33.50|69.99
Sharonov|c|75|12.37|173.10
Razumov|c|75|38.95|-114.63
Rimae Fresnel|v|75|28.11|3.73
Rimae Ritter|v|75|3.50|17.97
Waterman|c|75|-25.70|128.18
Condorcet|c|75|12.10|69.58
Von Neumann|c|75|40.28|153.25
Alekhin|c|75|-67.94|-131.85
Cajori|c|75|-47.67|168.70
Slipher|c|75|49.28|160.27
Saenger|c|75|4.49|102.80
Shternberg (Sternberg)|c|74|19.38|-116.82
Rima Messier|v|74|-0.76|44.55
Hédervári|c|74|-81.77|85.60
Einthoven|c|74|-5.06|110.06
Chappell|c|74|54.53|-176.77
Jansky|c|74|8.63|89.50
Jenner|c|74|-42.01|95.98
Vega|c|74|-45.41|63.27
Oenopides|c|73|57.13|-64.20
Reiner Gamma|v|73|7.39|-58.96
Deutsch|c|73|24.35|110.91
Mons Rümker|m|73|40.76|-58.38
Comstock|c|73|21.59|-122.05
Goclenius|c|73|-10.05|45.03
Olbers|c|73|7.30|-76.14
Avicenna|c|73|39.63|-97.28
Finsen|c|73|-42.29|-177.72
Orlov|c|73|-25.77|-175.08
Marconi|c|73|-9.48|145.20
Nearch|c|73|-58.58|39.01
Morse|c|73|21.90|-175.29
Lacus Odii|s|73|19.22|7.27
Boltzmann|c|72|-74.82|-90.41
Mineur|c|72|24.67|-161.73
Obruchev|c|72|-38.67|162.43
Racah|c|72|-13.50|-179.87
Riccius|c|72|-37.02|26.43
Bettinus|c|72|-63.40|-45.16
Subbotin|c|72|-29.32|135.71
Stevinus|c|72|-32.49|54.14
Young|c|71|-41.54|50.98
Philolaus|c|71|72.22|-32.88
Popov|c|71|16.93|99.38
Jackson|c|71|22.05|-163.32
Sarton|c|71|49.12|-121.14
Kircher|c|71|-67.01|-45.48
Lavoisier|c|71|38.17|-81.25
Rimae Maestlin|v|71|2.88|-40.48
Rheita|c|71|-37.10|47.17
Sinus Fidei|s|71|17.99|2.04
Parrot|c|71|-14.57|3.29
Gutenberg|c|71|-8.61|41.25
Lacus Perseverantiae|s|71|7.84|61.93
Nonius|c|71|-34.90|3.79
Werner|c|71|-28.03|3.29
Hainzel|c|71|-41.23|-33.52
O'Day|c|70|-30.42|157.29
Mariotte|c|70|-28.46|-139.06
Bhabha|c|70|-55.50|-165.31
Eudoxus|c|70|44.27|16.23
Bohr|c|70|12.71|-86.52
Kamerlingh Onnes|c|70|14.72|-116.29
Espin|c|70|28.15|109.34
Promontorium Taenarium|m|70|-18.63|-7.34
Rimae Gassendi|v|70|-17.47|-39.87
Rima Billy|v|70|-14.74|-48.04
Stratton|c|70|-5.60|164.70
Plutarch|c|70|24.18|79.05
Evans|c|69|-9.63|-133.78
Leavitt|c|69|-44.86|-139.89
Danjon|c|69|-11.42|123.90
Catena Taruntius|v|69|3.04|48.71
Balboa|c|69|19.24|-83.31
Florensky|c|69|25.45|131.85
Faraday|c|69|-42.45|8.75
Dziewulski|c|69|20.98|99.02
Simpelius|c|69|-72.61|14.74
Henyey|c|69|12.70|-152.33
Anaximander|c|69|66.97|-51.44
Omar Khayyam|c|69|58.21|-102.22
Doerfel|c|69|-68.97|-108.53
Störmer|c|69|57.14|146.65
Zach|c|69|-60.92|5.25
Stadius|c|68|10.48|-13.77
Titius|c|68|-26.75|100.66
Fernelius|c|68|-38.18|4.86
Le Monnier|c|68|26.66|30.50
Raimond|c|68|14.78|-159.63
Hercules|c|68|46.82|39.21
Green|c|68|3.69|133.12
Kirkwood|c|68|68.34|-156.66
Konstantinov|c|68|19.56|158.34
Rima Artsimovich|v|68|26.66|-38.65
Sinus Viscositatis|s|68|35.25|-40.99
Short|c|68|-74.54|-7.68
Kostinskiy|c|68|14.43|118.85
Segner|c|68|-58.96|-48.68
Rima T. Mayer|v|68|13.26|-31.37
Kiess|c|68|-6.41|84.11
Rosseland|c|68|-40.82|130.68
Lyapunov|c|68|26.43|89.36
Poncelet|c|68|75.91|-54.57
Pannekoek|c|68|-4.20|140.69
Crocco|c|68|-46.98|150.51
Cori|c|67|-50.48|-152.91
La Caille|c|67|-23.68|1.08
Sierpinski|c|67|-26.93|154.81
Barringer|c|67|-28.22|-150.43
Zsigmondy|c|67|59.52|-105.30
Wilsing|c|67|-20.97|-155.05
Zeno|c|67|45.15|72.98
St. John|c|67|10.07|149.98
Bečvář|c|67|-2.57|125.07
Wilson|c|67|-69.33|-42.83
Haskin|c|67|81.51|133.16
Weiss|c|67|-31.76|-19.59
Watt|c|67|-49.60|48.48
Polzunov|c|67|25.57|115.01
Artem'ev|c|66|10.40|-145.22
Thiessen|c|66|74.86|-169.50
Buys-Ballot|c|66|20.86|174.82
Dorsa Stille|v|66|26.91|-18.85
Jacobi|c|66|-56.82|11.30
Bronk|c|66|25.90|-134.67
Meshcherskiy|c|66|12.11|125.53
Kugler|c|66|-53.44|104.10
Rima Furnerius|v|66|-35.30|61.17
Ricco|c|66|74.92|177.05
Huggins|c|66|-41.07|-1.52
Gadomski|c|66|36.21|-147.36
Tseraskiy (Ceraski)|c|66|-48.66|142.64
Barbier|c|65|-23.85|157.93
Baco|c|65|-51.04|19.10
Evershed|c|65|35.30|-159.51
Poinsot|c|65|78.90|-146.22
Doppelmayer|c|65|-28.48|-41.51
Dunér|c|65|44.68|179.46
Valier|c|65|6.65|174.26
Mons Hua|m|65|45.71|-52.26
Heinsius|c|65|-39.48|-17.82
Dorsum Gast|v|65|24.38|8.71
Reichenbach|c|65|-30.48|47.95
Nöther (Noether)|c|65|66.35|-114.18
Alter|c|65|18.74|-107.80
Vesalius|c|65|-3.23|114.79
Lucretius|c|65|-8.22|-121.24
Appleton|c|65|37.05|158.17
Pilâtre|c|64|-60.17|-86.70
Mercurius|c|64|46.66|66.07
Petropavlovskiy|c|64|36.92|-115.28
Abbe|c|64|-57.58|174.77
Winlock|c|64|35.40|-105.92
Gregory|c|64|1.76|127.28
Gill|c|64|-63.77|75.95
Dreyer|c|64|10.24|97.09
Sechenov|c|64|-6.97|-143.09
De Sitter|c|64|79.81|38.57
Erro|c|64|5.68|98.54
Lexell|c|64|-35.78|-4.27
Harlan|c|63|-38.31|79.65
Apianus|c|63|-26.96|7.87
Lebedinskiy|c|63|7.84|-164.89
Hartmann|c|63|2.71|135.45
Steinheil|c|63|-48.71|46.66
Adams|c|63|-31.89|68.39
Bellinsgauzen (Bellingshausen)|c|63|-60.72|-164.85
Cleostratus|c|63|60.32|-77.40
Zucchius|c|63|-61.38|-50.65
Dyson|c|63|60.87|-121.71
Stetson|c|63|-39.58|-118.20
Dorsum Higazy|v|63|27.93|-17.47
Lampland|c|63|-31.17|131.51
Becquerel|c|63|40.79|129.50
Schjellerup|c|63|69.04|158.24
Macrobius|c|63|21.26|45.97
Edison|c|63|24.88|99.27
Siedentopf|c|63|22.05|135.08
Euctemon|c|63|76.26|30.57
Lowell|c|63|-12.97|-103.42
Perkin|c|62|47.02|-175.73
Promontorium Agarum|m|62|13.87|65.73
Carver|c|62|-43.46|127.60
Artamonov|c|62|25.44|103.79
Teisserenc|c|62|31.96|-136.28
Santbech|c|62|-20.99|44.06
Abulfeda|c|62|-13.87|13.91
Strömgren|c|62|-21.74|-132.37
Pirquet|c|62|-20.34|139.93
Anuchin|c|62|-48.85|101.66
Nishina|c|62|-44.57|-170.80
Helberg|c|62|22.63|-102.46
Belopol'skiy|c|62|-17.25|-128.23
von Braun|c|62|41.04|-78.08
Ohm|c|62|18.32|-113.78
Bredikhin|c|62|17.25|-158.37
Krasovskiy|c|62|3.79|-175.63
Gavrilov|c|62|17.41|131.22
Kramers|c|62|53.28|-127.98
Moiseev|c|62|9.44|103.26
Peirescius|c|62|-46.41|67.80
Mons Argaeus|m|61|19.33|29.01
Miller|c|61|-39.37|0.78
Boole|c|61|63.79|-87.29
Schumacher|c|61|42.42|60.81
Ramsay|c|61|-40.02|145.04
Buisson|c|61|-1.47|112.95
Lilius|c|61|-54.60|6.09
Rimae Focas|v|61|-27.68|-97.54
Paneth|c|61|62.60|-94.63
Cusanus|c|61|71.82|69.40
Rumford|c|61|-28.81|-169.80
Guericke|c|61|-11.57|-14.19
Bullialdus|c|61|-20.75|-22.26
Dalton|c|61|17.07|-84.45
Nušl|c|61|32.19|167.45
Kulik|c|60|41.98|-154.63
Chamberlin|c|60|-58.83|96.04
Brashear|c|60|-73.54|-171.57
Pawsey|c|60|44.24|145.29
Harvey|c|60|19.35|-146.51
Ten Bruggencate|c|60|-9.58|134.66
Pictet|c|60|-43.56|-7.49
Blanchinus|c|60|-25.32|2.44
Grissom|c|60|-46.92|-147.98
Idel'son|c|60|-81.35|112.69
Niepce|c|60|72.20|-120.15
Ibn Yunus|c|60|14.14|91.14
Capuanus|c|60|-34.09|-26.73
Hanno|c|60|-56.46|71.38
Wilkins|c|59|-29.58|19.58
Watson|c|59|-62.59|-124.05
Lindblad|c|59|70.03|-99.22
Kozyrev|c|59|-46.64|129.59
Cavalerius|c|59|5.10|-66.93
Fechner|c|59|-58.25|125.03
Chernyshev|c|59|47.01|174.41
Sylvester|c|59|82.65|-81.22
Comrie|c|59|23.39|-113.17
Bonpland|c|59|-8.38|-17.33
Hippocrates|c|59|70.26|-146.54
Montes Spitzbergen|m|59|34.47|-5.21
Langley|c|59|51.17|-86.05
Carpenter|c|59|69.52|-51.23
Mallet|c|59|-45.41|54.05
Mechnikov|c|59|-10.47|-148.99
Eratosthenes|c|59|14.47|-11.32
Street|c|59|-46.58|-10.74
Wrottesley|c|58|-23.90|56.62
Lade|c|58|-1.33|9.99
Oberbeck|c|58|-83.55|68.14
Lacchini|c|58|41.29|-107.83
Baade|c|58|-44.75|-82.03
Murchison|c|58|5.07|-0.21
Langevin|c|58|44.17|162.69
Fraunhofer|c|58|-39.52|59.06
Congreve|c|58|-0.28|-167.84
Rima Delisle|v|58|30.87|-32.35
Cannon|c|58|19.88|81.36
Hagen|c|58|-48.32|135.95
De Vries|c|58|-19.68|-176.78
Hamilton|c|57|-42.77|84.41
Hippalus|c|57|-24.92|-30.42
Taruntius|c|57|5.50|46.54
Boyle|c|57|-53.29|177.89
Lovelace|c|57|82.08|-109.51
Ulugh Beigh|c|57|32.67|-81.96
Leucippus|c|57|29.24|-116.41
Rimae Arzachel|v|57|-18.31|-1.38
Merrill|c|57|74.83|-117.45
Cassini|c|57|40.25|4.64
Schneller|c|57|41.34|-163.73
Firmicus|c|57|7.25|63.43
Haber|c|57|83.40|-94.63
Guillaume|c|57|45.16|-173.38
Schaeberle|c|57|-26.33|117.71
Froelich|c|57|80.00|-111.63
Cassegrain|c|57|-51.95|113.30
Marinus|c|57|-39.38|76.57
Pentland|c|56|-64.57|11.34
Eijkman|c|56|-63.21|-142.51
De Forest|c|56|-76.94|-163.33
Al-Khwarizmi|c|56|7.02|107.01
Kohlschütter|c|56|14.24|153.95
Behaim|c|56|-16.61|79.41
Lodygin|c|56|-17.42|-146.78
Kleymenov|c|56|-32.48|-140.36
Franklin|c|56|38.73|47.64
Belyaev|c|56|23.10|143.11
Khvol'son|c|56|-14.13|111.87
Chappe|c|56|-61.29|-91.24
Baldet|c|56|-53.32|-151.96
Pontanus|c|56|-28.42|14.36
Karrer|c|56|-52.06|-142.28
Petrov|c|55|-61.36|88.18
Seidel|c|55|-32.65|152.47
Bi Sheng|c|55|78.34|148.46
Patsaev|c|55|-16.77|133.60
Bunsen|c|55|41.40|-85.46
Catena Krafft|v|55|14.91|-72.25
Kidinnu|c|55|35.79|122.95
Volterra|c|55|56.55|131.64
Sanford|c|55|32.38|-139.21
Donner|c|55|-31.35|97.99
Rimae Opelt|v|55|-13.64|-18.14
Kane|c|55|62.99|25.84
Bartels|c|55|24.51|-89.85
Scoresby|c|55|77.73|14.13
Priestley|c|55|-56.71|108.47
Quetelet|c|55|42.66|-135.30
Strabo|c|55|61.94|54.42
Moulton|c|55|-60.91|97.57
Thebit|c|55|-22.01|-4.02
Saussure|c|55|-43.38|-3.88
Gum|c|55|-40.34|88.91
Cannizzaro|c|55|55.50|-99.73
Epigenes|c|55|67.50|-4.62
Dryden|c|54|-33.21|-156.15
De Moraes|c|54|49.38|143.00
Aristillus|c|54|33.88|1.21
Burckhardt|c|54|31.11|56.39
Maclaurin|c|54|-1.92|67.99
Rima Agatharchides|v|54|-20.38|-28.56
Rima Birt|v|54|-21.40|-9.28
Abul Wáfa|c|54|0.96|116.63
Zelinskiy|c|54|-28.74|166.86
Prager|c|54|-3.99|130.78
Von der Pahlen|c|54|-24.84|-133.01
Stokes|c|54|52.36|-88.11
Lehmann|c|54|-39.96|-56.17
Dante|c|54|25.36|180.00
Maunder|c|54|-14.53|-93.88
Ritz|c|54|-15.37|92.38
Lane|c|54|-9.50|132.36
Tiselius|c|54|6.89|176.70
Büsching|c|53|-38.04|19.96
Pizzetti|c|53|-35.06|119.29
Wan-Hoo (Van-Gu)|c|53|-9.96|-138.91
Ginzel|c|53|14.25|97.40
Challis|c|53|79.58|9.09
Kaiser|c|53|-36.49|6.48
Lindenau|c|53|-32.35|24.77
Rimae Theaetetus|v|53|33.04|5.87
Nefed'ev|c|53|-81.07|135.77
Widmannstätten|c|53|-6.09|85.43
Sumner|c|53|37.62|108.76
Cailleux|c|53|-60.41|153.50
Harriot|c|53|33.20|114.40
Moore|c|53|37.25|-177.55
Cavendish|c|53|-24.63|-53.78
Beals|c|53|37.11|86.58
Montes Secchi|m|52|2.72|43.17
Wexler|c|52|-68.88|90.71
Catena Davy|v|52|-10.98|-6.27
Timiryazev|c|52|-5.09|-147.15
Clark|c|52|-38.67|119.35
Schorr|c|52|-19.45|89.80
Amici|c|52|-10.06|-172.23
Nasireddin|c|52|-41.04|0.14
Agatharchides|c|52|-19.85|-31.11
Schubert|c|52|2.78|81.01
Anaxagoras|c|52|73.48|-10.17
Cooper|c|52|52.68|175.92
Chevallier|c|52|45.01|51.57
Chaffee|c|52|-39.07|-154.63
Fourier|c|52|-30.31|-53.10
Mees|c|52|13.57|-96.18
Delambre|c|51|-1.94|17.39
Porter|c|51|-56.15|-10.18
Buch|c|51|-38.90|17.68
Regnault|c|51|54.04|-87.88
Réaumur|c|51|-2.45|0.73
Lauritsen|c|51|-27.54|96.31
Meggers|c|51|24.30|122.94
Krafft|c|51|16.56|-72.72
Blazhko|c|51|31.37|-147.86
Neison|c|51|68.21|25.02
Firsov|c|51|4.20|112.70
Douglass|c|51|35.50|-122.72
Nobel|c|51|14.73|-101.39
Borman|c|51|-39.06|-148.25
Beaumont|c|51|-18.08|28.82
Zernike|c|51|18.34|168.40
Apollonius|c|51|4.51|60.96
Brunner|c|51|-9.86|90.91
Lacus Luxuriae|s|51|19.41|175.50
Nagaoka|c|51|19.51|154.05
Chacornac|c|50|29.88|31.67
Purkyně|c|50|-1.54|94.86
Boss|c|50|45.75|88.68
McKellar|c|50|-15.72|-170.86
Leuschner|c|50|1.67|-109.05
Rupes Toscanelli|v|50|26.97|-47.53
Promontorium Heraclides|m|50|40.60|-34.10
Promontorium Laplace|m|50|46.84|-25.51
Rimae Maupertuis|v|50|51.24|-22.82
Hevesy|c|50|83.09|149.15
Rutherfurd|c|50|-61.15|-12.25
Mohorovičić|c|50|-18.73|-164.83
Playfair|c|50|-23.56|8.45
Krylov|c|50|35.26|-166.11
Rima Flammarion|v|50|-2.38|-4.67
Dugan|c|50|64.12|103.11
Cardanus|c|50|13.27|-72.50
Eichstadt|c|50|-22.63|-78.42
Oberth|c|50|62.49|154.84
Pallas|c|50|5.48|-1.65
Voskresenskiy|c|49|27.91|-88.12
Neander|c|49|-31.35|39.88
Riedel|c|49|-48.89|-140.05
Lacus Oblivionis|s|49|-20.39|-168.52
Champollion|c|49|37.39|175.03
Möbius|c|49|15.63|101.13
Evdokimov|c|49|34.57|-153.04
Perel'man|c|49|-24.05|106.01
Opelt|c|49|-16.32|-17.64
Kapteyn|c|49|-10.79|70.59
Breislak|c|49|-48.31|18.31
Berzelius|c|49|36.55|50.95
Bayer|c|49|-51.62|-35.14
Shaler|c|48|-32.89|-85.27
Catena Timocharis|v|48|29.09|-13.21
Crookes|c|48|-10.40|-165.10
Bjerknes|c|48|-38.50|113.69
Gyldén|c|48|-5.37|0.23
Shirakatsi|c|48|-12.18|128.56
Capella|c|48|-7.65|34.92
Dubyago|c|48|4.38|69.95
Lacus Hiemalis|s|48|15.01|13.97
Rydberg|c|48|-46.43|-96.43
Cysatus|c|48|-66.21|-6.34
Almanon|c|48|-16.85|15.14
Dorsum Niggli|v|48|29.01|-52.28
Descartes|c|48|-11.74|15.67
Zöllner|c|48|-7.97|18.90
Proctor|c|48|-46.43|-5.04
Reimarus|c|48|-47.69|60.42
Holden|c|48|-19.19|62.53
Seneca|c|48|26.71|79.81
Azophi|c|48|-22.19|12.70
Stoney|c|48|-55.58|-156.38
Main|c|47|80.87|10.41
Bernoulli|c|47|34.93|60.61
Parry|c|47|-7.88|-15.78
Dirichlet|c|47|10.58|-152.05
Gernsback|c|47|-36.53|99.53
McNally|c|47|22.50|-127.65
Rost|c|47|-56.42|-33.84
Rimae Atlas|v|47|46.82|44.42
Rimae de Gasparis|v|47|-24.99|-50.30
Shi Shen|c|47|75.78|104.13
Heymans|c|46|74.76|-144.94
Krusenstern|c|46|-26.30|5.76
Van Maanen|c|46|36.03|128.18
Campanus|c|46|-28.04|-27.90
Mercator|c|46|-29.25|-26.11
Dewar|c|46|-2.61|165.62
Ellerman|c|46|-25.44|-120.39
van Rhijn|c|46|52.47|146.37
Prinz|c|46|25.49|-44.14
Crüger|c|46|-16.68|-66.96
Vil'ev|c|46|-5.76|144.39
Daguerre|c|46|-11.91|33.61
Deluc|c|46|-55.02|-2.98
Billy|c|46|-13.83|-50.24
Kies|c|46|-26.31|-22.63
Rima Cleomedes|v|46|27.98|56.51
Raspletin|c|46|-22.41|151.75
Maupertuis|c|45|49.70|-27.28
Chaucer|c|45|3.39|-140.71
Borda|c|45|-25.20|46.52
Hutton|c|45|37.22|168.68
Cook|c|45|-17.50|48.81
Rima Jansen|v|45|14.50|29.51
Gullstrand|c|45|44.95|-129.67
Seleucus|c|45|21.09|-66.66
Promontorium Kelvin|m|45|-26.95|-33.45
Vashakidze|c|45|43.65|93.01
Hansteen|c|45|-11.53|-52.06
Eimmart|c|45|23.97|64.80
Koval'skiy|c|45|-21.89|101.03
Cai Lun|c|45|80.12|113.66
Geber|c|45|-19.46|13.85
Delaunay|c|45|-22.26|2.62
Bilharz|c|45|-5.83|56.34
Murakami|c|45|-23.38|-140.97
Woltjer|c|45|44.87|-159.83
Aston|c|44|32.77|-87.68
Hoffmeister|c|44|15.04|136.84
Rhaeticus|c|44|0.03|4.92
Saunder|c|44|-4.26|8.72
Van Gent|c|44|15.42|160.27
Brisbane|c|44|-49.20|68.76
Dawson|c|44|-66.99|-135.05
Mons Vitruvius|m|44|19.33|30.74
Tsinger (Zinger)|c|44|56.54|175.71
Denning|c|44|-16.26|142.76
Sirsalis|c|44|-12.49|-60.51
Tralles|c|44|28.32|52.85
Goodacre|c|44|-32.67|14.08
Weber|c|44|50.06|-123.79
Stiborius|c|44|-34.49|31.99
Agrippa|c|44|4.10|10.47
Dorsum Nicol|v|44|18.32|22.66
Römer|c|44|25.43|36.41
Engel'gardt (Engelhardt)|c|44|5.39|-159.47
De Roy|c|44|-55.24|-98.99
Henderson|c|43|4.76|152.00
Klein|c|43|-11.99|2.53
Van den Bergh|c|43|30.91|-159.21
Lohse|c|43|-13.76|60.31
Fényi|c|43|-44.94|-105.06
Reinhold|c|43|3.28|-22.86
Hesiodus|c|43|-29.42|-16.42
Tempel|c|43|3.76|11.86
Abenezra|c|43|-20.99|11.89
Bowditch|c|43|-24.97|103.07
Bok|c|43|-20.26|-171.58
Mons Cabeus|m|43|-83.67|-36.16
Bergstrand|c|43|-18.72|176.44
Plana|c|43|42.25|28.22
Lubiniezky|c|43|-17.88|-23.89
Innes|c|43|27.85|119.31
Rima Gärtner|v|43|58.84|35.77
Houtermans|c|43|-9.42|87.38
Nikolaev|c|43|35.08|151.28
Chang Heng|c|43|18.90|112.21
Tacchini|c|43|5.08|85.82
Vitello|c|43|-30.42|-37.55
Delporte|c|42|-15.89|121.55
Gioja|c|42|83.35|1.76
Stoletov|c|42|44.82|-155.50
White|c|42|-44.80|-159.04
Oersted|c|42|43.09|47.25
Swann|c|42|51.96|112.52
Ganskiy (Hansky)|c|42|-9.64|97.00
Mons Huygens|m|42|19.92|-2.86
Kinau|c|42|-60.75|14.94
Palitzsch|c|42|-28.02|64.39
Nobili|c|42|0.17|75.95
Henry Frères|c|42|-23.52|-59.02
Rothmann|c|42|-30.81|27.70
Scobee|c|42|-31.36|-149.64
Boscovich|c|42|9.71|11.01
Poisson|c|41|-30.34|10.56
Isidorus|c|41|-7.96|33.50
Anders|c|41|-41.31|-143.30
Plinius|c|41|15.36|23.61
Malyy|c|41|22.03|105.56
Jarvis|c|41|-35.13|-148.21
Hansen|c|41|14.04|72.54
Lee|c|41|-30.66|-40.76
Krasnov|c|41|-29.93|-79.82
Tesla|c|41|38.36|124.73
Sniadecki|c|41|-22.29|-168.84
Parsons|c|41|37.25|-171.16
Bürg|c|41|45.07|28.21
Sundman|c|41|10.76|-91.69
Morozov|c|41|4.62|127.33
McAdie|c|41|2.11|92.22
Pikel'ner|c|41|-48.37|124.25
Arrhenius|c|41|-55.58|-91.45
Barkla|c|41|-10.67|67.22
Pogson|c|41|-42.38|111.11
Oppolzer|c|41|-1.52|-0.45
Volkov|c|41|-13.62|131.67
Pease|c|41|12.51|-106.30
Polybius|c|41|-22.46|25.63
Soddy|c|41|0.45|121.77
Asclepi|c|41|-55.19|25.52
Tamm|c|41|-4.32|146.38
Nicolai|c|41|-42.47|25.87
Kopff|c|40|-17.39|-89.68
Dorsum Guettard|v|40|-9.92|-18.26
Lewis|c|40|-18.51|-114.23
Ball|c|40|-35.92|-8.39
Haldane|c|40|-1.66|84.11
Wright|c|40|-31.55|-86.74
Anders' Earthrise|c|40|-11.73|100.47
Glushko|c|40|8.11|-77.67
Marius|c|40|11.90|-50.84
Lander|c|40|-15.34|131.81
Rima Gay-Lussac|v|40|13.18|-22.33
Alpetragius|c|40|-16.05|-4.51
Rima Calippus|v|40|37.03|12.66
Aristarchus|c|40|23.73|-47.49
Markov|c|40|53.43|-62.84
Palmieri|c|40|-28.64|-47.80
Tacitus|c|40|-16.20|18.95
Newcomb|c|40|29.76|43.67
Harpalus|c|40|52.73|-43.49
Pons|c|40|-25.43|21.55
Virtanen|c|40|15.64|176.74
Maraldi|c|40|19.36|34.80
Zanstra|c|39|2.93|124.69
Mairan|c|39|41.60|-43.50
Cepheus|c|39|40.68|45.78
Urey|c|39|27.93|87.43
Cichus|c|39|-33.29|-21.18
Herschel|c|39|-5.69|-2.09
Henry|c|39|-23.97|-57.01
Runge|c|39|-2.43|86.81
Liebig|c|39|-24.35|-48.30
Glazenap|c|39|-1.85|137.76
Celsius|c|39|-34.10|20.05
Stearns|c|39|34.68|162.60
Airy|c|39|-18.14|5.61
Autolycus|c|39|30.68|1.49
Hypatia|c|39|-4.25|22.58
Butlerov|c|39|12.05|-108.81
Lansberg|c|39|-0.31|-26.63
Dobrovol'skiy|c|38|-12.83|129.68
Hogg|c|38|33.51|121.96
Manilius|c|38|14.45|9.07
Tiling|c|38|-52.85|-133.11
Litke (Lütke)|c|38|-16.76|123.12
Nicholson|c|38|-26.22|-85.21
Faye|c|38|-21.39|3.81
Zhang Yuzhe|c|38|-69.07|-137.82
Mons Amundsen|m|38|-82.57|75.71
Healy|c|38|32.50|-111.00
Golovin|c|38|39.75|161.24
La Condamine|c|38|53.54|-28.22
Democritus|c|38|62.31|34.99
Ideler|c|38|-49.32|22.24
Fermat|c|38|-22.71|19.79
Holetschek|c|38|-27.61|151.15
Jenkins|c|38|0.37|78.04
Shuckburgh|c|38|42.65|52.71
Fontenelle|c|38|63.42|-18.96
von Behring|c|38|-7.75|71.72
Sharp|c|38|45.75|-40.22
Mons Penck|m|38|-10.00|21.74
Bianchini|c|38|48.78|-34.37
C. Mayer|c|38|63.26|17.31
da Vinci|c|37|9.10|44.95
Blanchard|c|37|-58.25|-93.50
Rima Conon|v|37|18.69|1.85
Ingalls|c|37|26.16|-153.34
Magelhaens|c|37|-11.98|44.07
Guthnick|c|37|-47.76|-94.04
Foster|c|37|23.59|-141.49
Ellison|c|37|54.93|-108.05
Grave|c|37|-17.04|150.23
Necho|c|37|-5.25|123.24
Moigno|c|37|66.27|28.80
Planté|c|37|-10.22|163.26
Grotrian|c|37|-66.15|128.28
Briggs|c|37|26.45|-69.19
Grigg|c|37|12.50|-130.13
Pettit|c|37|-27.52|-86.75
Schröter|c|37|2.74|-6.98
Damoiseau|c|37|-4.85|-61.25
Geiger|c|37|-14.39|158.41
Steklov|c|37|-36.73|-105.05
Monge|c|37|-19.24|47.54
Williams|c|36|42.02|37.31
Taylor|c|36|-5.28|16.65
Graff|c|36|-42.30|-88.71
Fesenkov|c|36|-23.16|135.14
Dufay|c|36|5.57|169.54
Lacroix|c|36|-37.93|-59.20
Das|c|36|-26.49|-137.05
Yakovkin|c|36|-54.42|-78.93
Herodotus|c|36|23.25|-49.84
Donati|c|36|-20.69|5.10
Thiel|c|36|40.17|-134.56
Mills|c|36|8.54|155.74
Sisakyan|c|36|41.07|109.13
Golitsyn|c|35|-25.20|-105.20
Nijland|c|35|33.19|134.17
Zupus|c|35|-17.18|-52.37
Lovell|c|35|-36.74|-142.47
Lockyer|c|35|-46.27|36.59
Rimae Secchi|v|35|0.99|44.08
Rimae Taruntius|v|35|5.83|46.83
Bingham|c|35|8.02|115.05
Grachev|c|35|-3.83|-108.42
Yerkes|c|35|14.60|51.70
Condon|c|35|1.87|60.36
Weigel|c|35|-58.39|-39.34
Louville|c|35|44.12|-46.04
Alhazen|c|35|15.91|71.83
Back|c|35|1.20|80.67
Tisserand|c|35|21.41|48.17
Halley|c|35|-8.05|5.73
Kao|c|35|-6.71|87.81
Warner|c|35|-3.98|87.35
Hooke|c|34|41.14|54.86
Godin|c|34|1.82|10.16
Egede|c|34|48.72|10.64
Timocharis|c|34|26.72|-13.10
Leonov|c|34|19.07|148.36
Calippus|c|34|38.92|10.72
Brown|c|34|-46.53|-17.99
Tebbutt|c|34|9.46|53.52
Davy|c|34|-11.85|-8.15
Argelander|c|34|-16.55|5.80
Chant|c|34|-40.14|-109.46
Ehrlich|c|34|40.82|-172.27
Kuo Shou Ching|c|33|8.10|-134.66
Van Vleck|c|33|-1.77|78.20
Palisa|c|33|-9.47|-7.19
Dorsum Owen|v|33|25.14|11.09
Zhiritskiy|c|33|-24.84|120.26
Mason|c|33|42.70|30.51
Hell|c|33|-32.41|-7.80
T. Mayer|c|33|15.54|-29.17
Gaudibert|c|33|-10.93|37.82
Galimov|c|33|-64.30|-126.53
Gould|c|33|-19.26|-17.25
Naonobu|c|33|-4.70|57.93
Walker|c|33|-25.82|-161.92
Anděl|c|33|-10.41|12.38
Auzout|c|33|10.21|64.01
Mons Wolff|m|33|16.88|-6.80
Smith|c|33|-31.79|-151.01
Petrie|c|33|45.14|108.47
Timaeus|c|33|62.91|-0.55
Keldysh|c|33|51.23|43.65
Coblentz|c|33|-38.09|126.65
Mons Delisle|m|32|29.42|-35.79
Katchalsky|c|32|5.91|116.07
Steno|c|32|32.61|161.78
Lindsay|c|32|-7.00|13.01
Delmotte|c|32|27.16|60.20
Mitchell|c|32|49.77|20.17
Bobone|c|32|26.70|-132.12
Nöggerath|c|32|-48.82|-45.84
Ctesibius|c|32|0.83|118.75
McNair|c|32|-35.93|-147.95
Weinek|c|32|-27.57|37.06
Rimae Boscovich|v|32|9.87|11.27
Archytas|c|32|58.87|4.99
Debes|c|32|29.47|51.62
Hall|c|32|33.81|36.75
Bohnenberger|c|32|-16.24|40.06
Kepínski|c|32|28.63|126.72
Lick|c|32|12.36|52.84
Fontana|c|31|-16.04|-56.79
Šafařík|c|31|10.44|176.70
Houssay|c|31|83.11|98.52
Tereshkova|c|31|28.21|143.84
Weierstrass|c|31|-1.26|77.15
Husband|c|31|-40.32|-147.84
Lohrmann|c|31|-0.44|-67.38
Lyell|c|31|13.63|40.56
Ibn-Rushd|c|31|-11.69|21.71
Van Wijk|c|31|-62.50|119.06
Vitruvius|c|31|17.66|31.28
de Gasparis|c|31|-25.83|-50.83
Rima Hansteen|v|31|-12.09|-52.99
Torricelli|c|31|-4.72|28.40
Spallanzani|c|31|-46.38|24.73
Kant|c|31|-10.62|20.20
Izsak|c|31|-23.32|117.59
Thales|c|31|61.74|50.27
Stein|c|31|7.00|179.11
Rima Réaumur|v|31|-2.84|2.47
Mons Hansteen|m|31|-12.19|-50.21
Fischer|c|30|7.99|142.44
Rima Yangel'|v|30|16.62|4.79
D'Arsonval|c|30|-10.31|124.59
Dove|c|30|-46.83|31.42
Drebbel|c|30|-40.93|-49.12
Hatanaka|c|30|29.33|-121.92
Lambert|c|30|25.77|-20.99
Mount Marilyn|a|30|1.130|40.000
Mons Ampère|m|30|19.32|-3.71
Reiner|c|30|6.92|-54.98
Haret|c|30|-58.77|-176.19
Sabine|c|30|1.38|20.07
Chadwick|c|30|-52.85|-101.34
D'Arrest|c|30|2.26|14.60
Horrocks|c|30|-3.99|5.85
Titov|c|30|28.55|150.29
Ritter|c|30|1.96|19.17
Kepler|c|29|8.12|-38.01
Kreiken|c|29|-9.05|84.55
Mons Vinogradov|m|29|22.35|-32.52
Atwood|c|29|-5.88|57.78
Grove|c|29|40.30|32.98
Tsu Chung-Chi|c|29|17.16|145.16
Littrow|c|29|21.50|31.39
Hind|c|29|-7.92|7.31
Encke|c|28|4.57|-36.68
Bondarenko|c|28|-17.24|136.89
Marco Polo|c|28|15.52|-2.05
Daniell|c|28|35.42|31.16
Hayford|c|28|12.68|-176.45
Heron (Hero)|c|28|0.65|119.88
Wöhler|c|28|-38.25|31.35
Tannerus|c|28|-56.44|21.92
Kearons|c|28|-11.59|-112.92
Sömmering|c|28|0.19|-7.53
Carrington|c|28|43.97|62.04
Rayet|c|28|44.65|114.50
Konoplev|c|28|-28.16|-124.37
Mädler|c|28|-11.04|29.76
Rittenhouse|c|28|-74.25|107.07
Kimura|c|27|-56.82|118.38
Rima Schröter|v|27|1.28|-6.25
Mons Gruithuisen Delta|m|27|36.07|-39.59
Drude|c|27|-38.56|-91.89
Menelaus|c|27|16.26|15.93
Rimae Palmieri|v|27|-27.83|-47.17
Viviani|c|27|5.16|117.15
Proclus|c|27|16.09|46.89
Onizuka|c|27|-36.38|-149.79
Catalán|c|27|-45.70|-87.37
Armiński|c|27|-16.36|154.22
Helmert|c|27|-7.56|87.67
Mons Hadley|m|26|26.69|4.12
Vogel|c|26|-15.11|5.83
Dembowski|c|26|2.88|7.27
Euler|c|26|23.26|-29.18
Wolf|c|26|-22.79|-16.63
Wallace|c|26|20.26|-8.75
Baily|c|26|49.78|30.56
Spörer|c|26|-4.30|-1.77
Arago|c|26|6.15|21.43
Pomortsev|c|26|0.74|66.91
Xenophon|c|26|-22.79|122.05
Franz|c|25|16.57|40.24
Schwabe|c|25|65.10|45.48
Gay-Lussac|c|25|13.88|-20.79
van den Bos|c|25|-5.26|145.95
Ramsden|c|25|-32.96|-31.88
Foucault|c|25|50.46|-39.86
Chalonge|c|25|-20.44|-116.35
Horrebow|c|25|58.80|-40.93
Triesnecker|c|25|4.18|3.60
Puiseux|c|25|-27.82|-39.19
Swasey|c|25|-5.46|89.67
Delisle|c|25|29.98|-34.68
Shapley|c|25|9.35|56.83
Gambart|c|25|0.92|-15.24
Theaetetus|c|25|37.01|6.06
Schönfeld|c|25|44.76|-98.00
Ross|c|24|11.67|21.74
Marci|c|24|22.23|-167.57
Mons Pico|m|24|45.82|-8.87
Kirchhoff|c|24|30.30|38.84
Mösting|c|24|-0.70|-5.88
Jansen|c|24|13.55|28.64
Schiaparelli|c|24|23.38|-58.82
Clausius|c|24|-36.90|-43.93
Burnham|c|24|-13.92|7.25
Robinson|c|24|59.06|-46.03
Ritchey|c|24|-11.13|8.48
Shatalov|c|24|24.26|140.48
Lawrence|c|24|7.35|43.30
Mons Tai|m|24|-44.56|175.83
Fox|c|24|0.47|98.14
McClure|c|24|-15.32|50.24
Helicon|c|24|40.43|-23.11
Sheepshanks|c|24|59.24|17.04
Lalande|c|24|-4.46|-8.65
Dale|c|23|-9.56|82.93
Müller|c|23|-7.64|2.04
Ludwig|c|23|-7.72|97.45
van Albada|c|23|9.36|64.35
Krieger|c|23|29.02|-45.61
König|c|23|-24.23|-24.68
Bliss|c|23|53.04|-13.78
Winkler|c|23|42.23|-178.81
Rima Krieger|v|23|29.29|-46.26
Harding|c|23|43.54|-71.66
Epimenides|c|23|-40.92|-30.33
Crozier|c|23|-13.56|50.72
Bergman|c|23|6.97|137.49
Mons Piton|m|23|40.72|-0.92
Loewy|c|22|-22.69|-32.85
Moissan|c|22|4.77|137.45
Maskelyne|c|22|2.16|30.04
Picard|c|22|14.57|54.72
Hume|c|22|-4.68|90.47
Bouguer|c|22|52.32|-35.82
Resnik|c|22|-34.15|-150.84
Secchi|c|22|2.40|43.56
De Vico|c|22|-19.71|-60.32
Giordano Bruno|c|22|35.97|102.89
Feoktistov|c|22|30.73|140.50
Focas|c|22|-33.70|-93.91
Lents (Lenz)|c|22|2.72|-102.30
Aryabhata|c|22|6.20|35.17
Lassell|c|22|-15.49|-7.90
Wróblewski|c|22|-24.00|152.80
Ukert|c|22|7.71|1.37
Mons La Hire|m|22|27.66|-25.51
Mont Blanc|m|22|45.41|0.44
Elger|c|22|-35.40|-29.81
Webb|c|21|-0.98|60.00
Haidinger|c|21|-39.18|-25.14
Protagoras|c|21|56.02|7.34
Kramarov|c|21|-2.29|-98.89
Taurus-Littrow Valley|a|21|20.070|30.787
Conon|c|21|21.66|1.95
Galle|c|21|55.87|22.33
Tyndall|c|21|-35.20|117.64
Le Verrier|c|21|40.33|-20.61
Alfraganus|c|21|-5.42|18.97
McCool|c|20|-41.28|-146.26
Mons Dieter|m|20|5.00|120.30
Maclear|c|20|10.52|20.10
Diderot|c|20|-20.42|121.54
Promontorium Fresnel|m|20|28.63|4.75
Mons Gruithuisen Gamma|m|20|36.56|-40.72
Promontorium Agassiz|m|19|42.40|1.77
South Massif|a|18|19.909|30.355
Mons Hadley Delta|m|17|25.72|3.71
Promontorium Deville|m|17|43.31|1.14
North Massif|a|16|20.536|30.719
Mons Maraldi|m|16|20.34|35.50
Rima Zahia|v|15|25.02|-30.46
Rima Carmen|v|15|19.95|29.30
Rima Dawes|v|15|17.58|26.63
Scarp|a|15|20.293|30.586
Rima Cleopatra|v|15|30.03|-53.80
Rima Siegfried|v|14|-25.82|103.01
Smoky Mountains|a|14|-8.670|15.509
Rima Wan-Yu|v|14|19.98|-31.43
Mons Moro|m|14|-11.84|-19.84
Mons Ganau|m|13|4.79|120.59
Mons Usov|m|13|11.91|63.26
Sculptured Hills|a|12|20.239|31.064
Promontorium Archerusia|m|11|16.80|21.94
Rimae Prinz|v|11|27.05|-43.51
Mons Heng|m|11|42.56|-52.12
Stone Mountain|a|11|-9.170|15.572
Mons André|m|11|5.18|120.56
Rima Vladimir|v|11|25.20|-0.75
Rimae Vasco da Gama|v|10|11.55|-84.03
Catena Littrow|v|10|22.23|29.61
Catena Pierre|v|9.44|19.76|-31.86
Rupes Boris|v|8.58|30.67|-33.60
Rima Rudolf|v|8.29|19.71|29.62
Mons Esam|m|7.92|14.61|35.71
Rimae Doppelmayer|v|7.8|-26.23|-44.53
Catena Brigitte|v|7.65|18.50|27.49
Dorsum Thera|v|7.25|24.40|-31.42
Mons Ardeshir|m|7.1|5.03|121.04
Mons Herodotus|m|6.77|27.50|-52.94
Apennine Front|a|6.63|25.922|3.684
Mons Latreille|m|6.4|18.47|61.92
Light Mantle|a|4.58|20.163|30.528
Catena Yuri|v|4.52|24.41|-30.38
Rima Reiko|v|4.29|18.55|27.71
Rima Marcello|v|3.95|18.59|27.74
Rima Sung-Mei|v|3.88|24.59|11.28
Wessex Cleft|a|3.49|20.343|30.892
Bear Mountain|a|3.46|19.980|30.773
Family Mountain|a|3.39|20.379|30.342
South Cluster|a|3.16|26.022|3.705
North Complex|a|3.09|26.254|3.593
Vallis Krishna|v|2.9|24.50|11.26
Plain|a|2.8|26.154|3.641
St. George|a|2.42|25.963|3.538
Tortilla Flat|a|2.23|20.187|30.604
Vallis Christel|v|2.1|24.54|11.08
Crescent|a|1.98|-2.998|-23.434
Terrace|a|1.5|26.145|3.562
Mons Dilip|m|1.37|5.58|120.87
Ravine|a|1.06|-8.837|15.558
North Ray|a|0.95|-8.815|15.484
Wreck|a|0.94|-9.067|15.457
Stubby|a|0.93|-9.092|15.481
Kiva|a|0.88|-8.841|15.450
Nansen-Apollo|a|0.86|20.118|30.521
Gator|a|0.85|-8.945|15.547
Old Nameless|a|0.83|-3.720|-17.420
Palmetto|a|0.76|-8.922|15.497
Trap|a|0.76|-9.048|15.431
South Ray|a|0.7|-9.149|15.383
Bridge|a|0.69|26.037|3.512
Snowman|a|0.65|-3.020|-23.420
Hess-Apollo|a|0.64|20.093|30.745
Lara|a|0.62|20.170|30.554
Camelot|a|0.61|20.195|30.732
Cochise|a|0.56|20.250|30.843
Trident|a|0.56|20.176|30.769
Emory|a|0.55|20.120|30.785
Shakespeare|a|0.54|20.243|30.816
Steno-Apollo|a|0.52|20.146|30.795
Victory|a|0.51|20.221|30.675
Sherlock|a|0.49|20.184|30.813
Mackin|a|0.48|20.104|30.726
Powell|a|0.4|20.161|30.763
Dune|a|0.38|26.037|3.662
Horatio|a|0.38|20.185|30.710
Middle Crescent|a|0.36|-3.000|-23.440
Elbow|a|0.34|26.030|3.599
Spook|a|0.34|-8.982|15.477
Cone|a|0.33|-3.625|-17.434
Index|a|0.32|26.104|3.657
Triplet|a|0.32|-3.650|-17.470
Bowen-Apollo|a|0.3|20.274|30.865
Flag|a|0.24|-8.973|15.449
Brontë|a|0.21|20.172|30.675
Earthlight|a|0.21|26.061|3.650
Surveyor|a|0.2|-3.020|-23.420
West|a|0.19|0.670|23.491
Bench|a|0.18|-3.020|-23.430
Baby Ray|a|0.17|-9.084|15.424
Last|a|0.15|26.126|3.636
Doublet|a|0.13|-3.640|-17.480
Falcon|a|0.12|20.308|30.307
Head|a|0.12|-3.010|-23.430
Rhysling|a|0.12|26.073|3.623
Shorty|a|0.11|20.217|30.625
Halfway|a|0.11|-8.975|15.465
Van Serg|a|0.1|20.233|30.831
Spur|a|0.08|25.982|3.667
Cinco|a|0.07|-9.100|15.516
End|a|0.06|-8.911|15.513
Weird|a|0.05|-3.640|-17.460
Little West|a|0.04|0.674|23.476
Flank|a|0.04|-3.640|-17.440
Spot|a|0.04|-8.983|15.502
Plum|a|0.03|-8.976|15.452
Double|a|0.01|0.674|23.473
Sharp-Apollo|a|0.01|-3.020|-23.430
Block|a|0.01|-3.010|-23.420
Halo|a|0.01|-3.020|-23.420
Mons Agnes|m|0.0|18.66|5.33
Planitia Descensus|v|0.0|7.18|-64.15
`;
