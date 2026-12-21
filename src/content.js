import {studies,titleOf} from './catalog.js'
import {panoramas} from './panoramas.js'
import {t} from './i18n.js'

// Concise bilingual descriptions for the visitor-facing catalogue.
const copy={
  4:['Living Bridge','HafenCity – Kleiner Grasbrook','Eine bewohnte Brücke mit öffentlicher Promenade über der Norderelbe.','A residential bridge with a public promenade across the Northern Elbe.'],
  5:['Science Center','Magdeburger Hafen','Ein Museum in Form eines senkrechten Rings mit freien Blicken auf den Hafen.','A ring-shaped museum framing views of the harbour.'],
  12:['Dalmannkai','HafenCity','Eine geschwungene Gebäudezeile zwischen zwei Hafenbecken mit Wohnungen, Büros und öffentlichen Wegen.','A curving waterfront block combining homes, offices and public paths between two harbour basins.'],
  36:['Kehrwiederspitze','Western Speicherstadt','Ein schlanker, segelförmiger Turm an der westlichen Spitze der Speicherstadt.','A slim, sail-shaped tower at the western tip of Speicherstadt.'],
  11:['MediaCityPort','Kaispeicher A','Drei Wettbewerbsentwürfe für einen Medienstandort, wo heute die Elbphilharmonie steht.','Three competition proposals for a media hub on the site of today’s Elbphilharmonie.'],
  1:['Chicago Square','Elbbrücken','Eine Pyramide, zwei Medientürme und ein schlankes Hochhaus markieren den östlichen Stadteingang.','A pyramid, two media towers and a slender high-rise mark the eastern gateway to the city.'],
  21:['Hamburg Trade Fair','Eastern Baakenhafen','Messehallen und ein gläsernes Foyer am Hafenbecken.','Exhibition halls and a glass foyer beside the harbour basin.'],
  22:['Olympic Games','Kleiner Grasbrook','Ein olympisches Sportviertel mit Stadion im Hafen für die Bewerbung um die Spiele 2024.','An Olympic sports district and stadium in the harbour, proposed for the 2024 bid.'],
  23:['University on the Harbour','Kleiner Grasbrook','Ein universitärer Campus mit offenen Höfen, einer Allee und einem zentralen Platz am Wasser.','A waterfront university campus with open courtyards, a central avenue and a public square.'],
  6:['Gruner + Jahr','Baumwall · Neustadt','Ein geschlossenes Verlagsquartier mit Innenhöfen hinter der Flutschutzmauer.','A publishing headquarters with enclosed courtyards behind the flood defence wall.'],
  7:['Spitalerstraße','Old Town · Central Station','Ein großzügiger Platz am Eingang der Einkaufsstraße mit Brunnen und Arkade.','A spacious square with a fountain and arcade at the entrance to the shopping street.'],
  8:['Kunsthalle','Glockengießerwall','Ein Museum auf Stelzen mit einer umlaufenden Freitreppe und pyramidenförmigen Dächern.','An elevated museum with a winding staircase and pyramid-shaped roofs.'],
  9:['Spiegel Building','Deichtorplatz','Mehrere gläserne Hochhäuser verbinden sich durch eine hohe zentrale Halle.','Several glass towers connected by a tall central atrium.'],
  14:['Domplatz','Hammaburg-Platz','Ein Ensemble aus Glas und Backstein mit Bibliothek, archäologischem Zentrum und Wohnungen.','A glass and brick ensemble with a library, archaeological centre and homes.'],
  15:['City-Hof','Klosterwall','Ein Hotel und ein Wohn- und Büroblock öffnen einen Durchgang zum Kontorhausviertel.','A hotel and a residential and office block open a passage into the Kontorhaus district.'],
  20:['Burchardplatz','Kontorhaus district','Ein autofreier Platz aus Naturstein mit Bauminseln und freier Mitte.','A car-free stone square with islands of trees and an open centre.'],
  28:['Alster Car Park','Inner Alster','Ein unterirdisches Parkhaus für rund 4.000 Autos unter der Binnenalster.','An underground car park for around 4,000 vehicles beneath the Inner Alster.'],
  13:['Spielbudenplatz','Reeperbahn · St. Pauli','Ein öffentlicher Platz mit roten Leuchten, auf denen Besucher eigene Nachrichten anzeigen können.','A public square with red lights that visitors can use to display their own messages.'],
  37:['Fish Market','St. Pauli · Pinnasberg','Zwei Hochhäuser und eine obere Fußgängerebene am Fischmarkt.','Two towers and a raised pedestrian terrace at the fish market.'],
  16:['Tchibo Plan','St. Pauli · Hafenstraße','Ein dichtes Geschäftsviertel mit Hochhäusern und getrennten Fußgängerwegen am Hafen.','A dense business district with towers and separated pedestrian routes by the harbour.'],
  19:['Islands of Dreams','Altona · Neumühlen','Ein Sandstrand mit Stegen und einem Leuchtturm entlang des Elbufers.','A sandy beach with piers and a lighthouse along the Elbe.'],
  17:['City-West','Ottensen · Altona Station','Ein neues Büroviertel westlich des Bahnhofs Altona mit Hochhäusern und Boulevard.','A business district west of Altona station with high-rises and a boulevard.'],
  10:['Environmental Agency','Ottensen · Am Born','Ein Verwaltungsgebäude mit Lichthof und Dachgarten in Ottensen.','An office complex with an atrium and roof garden in Ottensen.'],
  39:['Sonninhof on the Canal','Hammerbrook · Sonnin Canal','Ein dichtes Quartier aus rotem Backstein mit Arkaden und öffentlichem Uferweg.','A dense red-brick neighbourhood with arcades and a public canal-side path.'],
  2:['Sonninhof','Hammerbrook','Wohnhöfe zwischen Sonninstraße und Kanal mit unterschiedlich hohen Gebäudeflügeln.','Residential courtyards between Sonninstraße and the canal, framed by buildings of varying heights.'],
  3:['City Gateway','Billhorner Brückenstraße','Ein begrünter Stadteingang mit kompakten Gebäudeblöcken und einem höheren Wahrzeichen.','A green city gateway with compact blocks and a taller landmark.'],
  18:['Allermöhe','Billwerder · Suburban railway','Ein langes Wohngebiet mit Wasserläufen auf beiden Seiten der Bahnlinie.','A long residential district with waterways on both sides of the railway.'],
  31:['Elbe Cable Car','St. Pauli – Steinwerder','Eine Gondelbahn von St. Pauli über die Elbe zu den Musicaltheatern.','A cable car from St. Pauli across the Elbe to the musical theatres.'],
  25:['Baumwall Tunnel','Baumwall – Steinwerder','Ein Straßentunnel vom Baumwall unter der Elbe zum Hafen.','A road tunnel from Baumwall beneath the Elbe to the harbour.'],
  27:['Twin Köhlbrand Bridge','Köhlbrand','Eine zweite Brücke parallel zur Köhlbrandquerung.','A second bridge running parallel to the Köhlbrand crossing.'],
  24:['Urban Motorway','Wallring · Neustadt','Eine Hochstraße entlang der Esplanade vom Wallring bis zum Millerntor.','An elevated motorway along the Esplanade from the Wallring to Millerntor.'],
  29:['Transrapid','Central Station – Hammerbrook','Eine Magnetschwebebahn vom Hauptbahnhof in Richtung Moorfleet.','A magnetic levitation railway from the central station towards Moorfleet.'],
  30:['Light Rail','Central Station – Jungfernstieg','Eine Stadtbahnverbindung vom Hauptbahnhof zur Binnenalster.','A light rail connection between the central station and the Inner Alster.'],
  26:['Deep-water Port','Neuwerk · Scharhörn','Eine künstliche Hafeninsel vor der Elbmündung mit einem Damm zum Festland.','An artificial port island off the Elbe estuary, linked to the mainland by a causeway.'],
  32:['Elbe Barrier','Tinsdal · Neßsand','Ein Sperrwerk über Haupt- und Nebenelbe zum Schutz Hamburgs vor Sturmfluten.','A barrier across both branches of the Elbe to protect Hamburg from storm surges.']
}
export function studyCopy(id){
  const [name,place,german,english]=copy[id]
  return {name:t(titleOf(id),name),place:t(studies[id].place,place),text:t(german,english)}
}
const scenes={
  grasbrook:['Stadium or campus?','Kleiner Grasbrook','The stadium and Living Bridge offer two very different visions of the harbour.'],
  seilbahn:['Above the shipyard','Steinwerder','Cable cars cross the Elbe as the skyline rises in the evening light.'],
  giebel:['Glass above the quay','Southern end of Living Bridge','Two residential rows frame the wide stairway leading up to the promenade.'],
  baakenhafen:['Towers or exhibition halls?','Baakenhafen','Chicago Square and the trade fair offer alternatives at the eastern end of HafenCity.'],
  kehrwieder:['Two new silhouettes','Kehrwiederspitze and Kaispeicher A','The tower and MediaCityPort offer an alternative skyline near Speicherstadt.'],
  aufgang:['The first step','Kleiner Grasbrook · eye level','The broad steps lead from the riverbank to a promenade surrounded by homes.'],
  ponton:['Gondolas at sunset','Überseebrücke · looking west','The gondolas cross the Elbe in the evening sun.'],
  kai:['Walking towards Speicherstadt','Überseebrücke · looking east','A walk along floating piers towards an alternative Speicherstadt skyline.']
}
export function sceneCopy(key){
  const p=panoramas.find(item=>item.key===key)
  const [name,place,text]=scenes[key]
  return {name:t(p.name,name),place:t(p.place,place),text:t(p.text,text)}
}
