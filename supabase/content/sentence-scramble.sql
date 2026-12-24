-- Public Sentence Scramble content. Run as an authorised database operator.
-- For this game only, room is the difficulty and name is the JSON content payload.
-- Fields: difficulty | English sentence | Turkish meaning | optional hint | optional existing ID.
DO $import$
DECLARE
  source constant text := $sentences$
easy|I eat an apple.|Ben bir elma yerim.|Who is doing the action? Start with that word.
easy|She goes to school.|O okula gider.|Start with the person.
easy|The sky is blue.|Gökyüzü mavidir.|Start with what you are describing.
easy|The bus stops here.|Otobüs burada durur.
easy|I drink tea at breakfast.|Kahvaltıda çay içerim.
easy|My keys are on the table.|Anahtarlarım masanın üzerinde.
easy|We walk to the park.|Parka yürüyoruz.
easy|Sam reads every evening.|Sam her akşam kitap okur.
easy|The shop closes at six.|Dükkân saat altıda kapanır.
easy|Please open the window.|Lütfen pencereyi aç.
easy|Our garden has two trees.|Bahçemizde iki ağaç var.
easy|The milk is in the fridge.|Süt buzdolabında.
easy|They live near the station.|İstasyonun yakınında yaşıyorlar.
easy|I need a clean towel.|Temiz bir havluya ihtiyacım var.
easy|The cat sleeps on a chair.|Kedi bir sandalyede uyur.
easy|We buy bread on Fridays.|Cuma günleri ekmek alırız.
easy|The water feels cold.|Su soğuk geliyor.
easy|Put the cups on the shelf.|Fincanları rafa koy.
easy|I can hear the rain.|Yağmurun sesini duyabiliyorum.
easy|This bag is too heavy.|Bu çanta çok ağır.
easy|Her coat is by the door.|Paltosu kapının yanında.
easy|Do you like soup?|Çorba sever misin?
easy|My phone needs charging.|Telefonumu şarj etmem gerekiyor.
easy|There are clouds over the hills.|Tepelerin üzerinde bulutlar var.
easy|The kettle is boiling.|Su ısıtıcısındaki su kaynıyor.
easy|We have enough time.|Yeterince vaktimiz var.
easy|The train is late.|Tren gecikti.
easy|I washed my hands.|Ellerimi yıkadım.
easy|His shoes are wet.|Ayakkabıları ıslak.
easy|She takes the lift upstairs.|Üst kata asansörle çıkıyor.
easy|The street is very quiet.|Sokak çok sessiz.
easy|I found a coin.|Bir bozuk para buldum.
easy|He works in a library.|Bir kütüphanede çalışıyor.
easy|Please turn off the light.|Lütfen ışığı kapat.
easy|These grapes taste sweet.|Bu üzümler tatlı.
easy|Our clock is five minutes slow.|Saatimiz beş dakika geri.
easy|I made a cheese sandwich.|Peynirli bir sandviç yaptım.
easy|The dog waits outside.|Köpek dışarıda bekliyor.
easy|She bought a blue jumper.|Mavi bir kazak aldı.
easy|We met after lunch.|Öğle yemeğinden sonra buluştuk.
easy|Can you carry this box?|Bu kutuyu taşıyabilir misin?
easy|The floor is still damp.|Zemin hâlâ nemli.
easy|I forgot my umbrella.|Şemsiyemi unuttum.
easy|I keep maps in this drawer.|Haritaları bu çekmecede tutarım.
easy|The market opens early.|Pazar erken açılır.
easy|There is rice in the cupboard.|Dolapta pirinç var.
easy|My bicycle has a flat tyre.|Bisikletimin lastiği patlak.
easy|Pass me the pepper, please.|Lütfen karabiberi bana uzat.
easy|A robin landed on the fence.|Çite bir kızılgerdan kondu.
easy|This room gets morning sun.|Bu oda sabah güneşi alır.
easy|He swept the front step.|Kapının önündeki basamağı süpürdü.
easy|Where is the nearest postbox?|En yakın posta kutusu nerede?
easy|We ate outside in the sunshine.|Güneşin altında dışarıda yemek yedik.
easy|I left my glasses at home.|Gözlüğümü evde bıraktım.
easy|The river looks calm today.|Nehir bugün sakin görünüyor.
easy|My sister plays the piano.|Kız kardeşim piyano çalar.
easy|Rinse the bowl with cold water.|Kâseyi soğuk suyla durula.
easy|I usually cycle to work.|Genellikle işe bisikletle giderim.
easy|The ticket is in your pocket.|Bilet cebinde.
easy|We need another chair.|Bir sandalyeye daha ihtiyacımız var.
easy|A candle stood on the mantelpiece.|Şömine rafında bir mum vardı.
easy|I put some fruit in the bowl.|Kâseye biraz meyve koydum.
easy|The biscuits are in the tin.|Bisküviler metal kutuda.
easy|The river runs under the bridge.|Nehir köprünün altından akar.
easy|She hung her scarf on a hook.|Atkısını bir askıya astı.
easy|We left before dark.|Hava kararmadan ayrıldık.
easy|The box contains six plates.|Kutunun içinde altı tabak var.
easy|I heard a knock at the door.|Kapının çalındığını duydum.
easy|The steps are made of stone.|Basamaklar taştan yapılmış.
easy|Let’s sit beside the window.|Pencerenin yanına oturalım.
easy|He picked a leaf from the ground.|Yerden bir yaprak aldı.
easy|Our neighbour grows mint.|Komşumuz nane yetiştiriyor.
easy|Has the post arrived yet?|Posta geldi mi?
easy|The sea looks grey this morning.|Deniz bu sabah gri görünüyor.
easy|I sent the parcel yesterday.|Paketi dün gönderdim.
easy|Press the green button once.|Yeşil düğmeye bir kez bas.
easy|The socks are under the bed.|Çoraplar yatağın altında.
easy|It takes ten minutes by bus.|Otobüsle on dakika sürer.
easy|Bring your notebook on Monday.|Pazartesi defterini getir.
easy|This pen writes in blue ink.|Bu kalem mavi mürekkeple yazıyor.
easy|She tied the ribbon neatly.|Kurdeleyi düzgünce bağladı.
easy|The leaves fell onto the path.|Yapraklar patikaya düştü.
easy|My toast is getting cold.|Kızarmış ekmeğim soğuyor.
easy|The bench is beside the pond.|Bank göletin yanında.
easy|We share a table at work.|İş yerinde aynı masayı paylaşıyoruz.
easy|The parcels arrived this morning.|Paketler bu sabah geldi.
easy|I put my watch in the drawer.|Saatimi çekmeceye koydum.
easy|The baker makes fresh rolls.|Fırıncı taze küçük ekmekler yapar.
easy|There are flowers by the gate.|Kapının yanında çiçekler var.
easy|She waited in the queue.|Kuyrukta bekledi.
easy|The office has three windows.|Ofisin üç penceresi var.
easy|I can fix the loose handle.|Gevşek kolu tamir edebilirim.
easy|The lights went out at midnight.|Işıklar gece yarısı söndü.
easy|We crossed the road together.|Yolu birlikte geçtik.
easy|The birds fly over the roof.|Kuşlar çatının üzerinden uçar.
easy|Leave the boots by the stairs.|Botları merdivenlerin yanına bırak.
easy|I took the wrong turning.|Yanlış sokağa döndüm.
easy|The wind blew all afternoon.|Rüzgâr bütün öğleden sonra esti.
easy|This mug belongs to Alex.|Bu kupa Alex’e ait.
easy|I watered the plants after dinner.|Akşam yemeğinden sonra bitkileri suladım.
medium|We played football yesterday.|Dün futbol oynadık.|Who played? What did they play? When?
medium|Where do you live?|Nerede yaşıyorsun?|Question word comes first.
medium|I stayed home because it was raining.|Yağmur yağdığı için evde kaldım.|Start with I, then explain why.
medium|We waited for the rain to stop before leaving.|Ayrılmadan önce yağmurun dinmesini bekledik.
medium|I have never been to this museum before.|Bu müzeye daha önce hiç gelmedim.
medium|Could you tell me when the next bus leaves?|Sonraki otobüsün ne zaman kalkacağını söyler misiniz?
medium|The café was quieter than I had expected.|Kafe beklediğimden daha sessizdi.
medium|She has been practising the same tune all week.|Bütün hafta aynı ezgiyi çalışıyor.
medium|If the shop is shut, we can come back tomorrow.|Dükkân kapalıysa yarın tekrar gelebiliriz.
medium|I put the bread in the oven while you were out.|Sen dışarıdayken ekmeği fırına koydum.
medium|They are planning to paint the hallway this weekend.|Bu hafta sonu koridoru boyamayı planlıyorlar.
medium|This is the book that you lent me last month.|Bu, geçen ay bana ödünç verdiğin kitap.
medium|You should check the weather before setting off.|Yola çıkmadan önce hava durumuna bakmalısın.
medium|I used to take the bus, but now I walk.|Eskiden otobüse binerdim ama artık yürüyorum.
medium|The milk had gone off by the time we got home.|Eve vardığımızda süt çoktan bozulmuştu.
medium|She asked whether I wanted any sugar in my tea.|Çayıma şeker isteyip istemediğimi sordu.
medium|They chose a table where they could see the harbour.|Limanı görebilecekleri bir masa seçtiler.
medium|Could we move the meeting to Thursday morning instead?|Toplantıyı bunun yerine perşembe sabahına alabilir miyiz?
medium|You can borrow the umbrella as long as you return it.|Geri getirdiğin sürece şemsiyeyi ödünç alabilirsin.
medium|The neighbours have offered to water the plants for us.|Komşular bitkilerimizi sulamayı teklif ettiler.
medium|I would rather have soup than another sandwich today.|Bugün bir sandviç daha yemek yerine çorba içmeyi tercih ederim.
medium|We heard someone playing a guitar in the square.|Meydanda birinin gitar çaldığını duyduk.
medium|Since the lift is broken, we’ll take the stairs.|Asansör bozuk olduğu için merdivenleri kullanacağız.
medium|Have you ever forgotten where you parked your car?|Arabanı nereye park ettiğini hiç unuttun mu?
medium|I finally found the receipt that I was looking for.|Sonunda aradığım fişi buldum.
medium|We can leave the windows open until it gets dark.|Hava kararana kadar pencereleri açık bırakabiliriz.
medium|I didn’t realise the exhibition was free on Sundays.|Serginin pazar günleri ücretsiz olduğunu fark etmemiştim.
medium|He passed me a towel so I could dry the dishes.|Bulaşıkları kurulayabilmem için bana bir havlu uzattı.
medium|The train was already moving when we reached the platform.|Perona vardığımızda tren çoktan hareket ediyordu.
medium|She wanted a jacket that was warm without being bulky.|Hantal olmayan ama sıcak tutan bir ceket istiyordu.
medium|The recipe says to stir the sauce until it thickens.|Tarif, sos koyulaşana kadar karıştırmayı söylüyor.
medium|I’m saving the last slice for whoever gets home first.|Son dilimi eve ilk gelene ayırıyorum.
medium|We’ll be late unless we catch the next train.|Sonraki trene yetişemezsek geç kalacağız.
medium|I haven’t decided what to bring to the picnic yet.|Pikniğe ne getireceğime henüz karar vermedim.
medium|My neighbour taught me how to mend a puncture.|Komşum bana patlak lastiği nasıl onaracağımı öğretti.
medium|Could you speak a little more slowly, please?|Lütfen biraz daha yavaş konuşabilir misiniz?
medium|The garden looks much brighter since we trimmed the hedge.|Çiti budadığımızdan beri bahçe çok daha aydınlık görünüyor.
medium|I put a note on the door in case you came early.|Erken gelirsin diye kapıya bir not astım.
medium|We found a shortcut that took us past the allotments.|Bizi hobi bahçelerinin yanından geçiren bir kestirme bulduk.
medium|How long have you been waiting for the delivery?|Teslimatı ne zamandır bekliyorsun?
medium|The washing will dry faster if you hang it outside.|Çamaşırları dışarıya asarsan daha çabuk kururlar.
medium|Ben missed the turning because the sign was hidden.|Levha görünmediği için Ben dönüşü kaçırdı.
medium|She put the leftovers away before washing the dishes.|Bulaşıkları yıkamadan önce kalan yemeği kaldırdı.
medium|My brother is learning to cook without following a recipe.|Erkek kardeşim tarife bakmadan yemek yapmayı öğreniyor.
medium|I’d like to know whether there are any tickets left.|Hiç bilet kalıp kalmadığını öğrenmek istiyorum.
medium|We stayed indoors while the wind was at its strongest.|Rüzgâr en kuvvetli hâlindeyken içeride kaldık.
medium|The coat I tried on was too loose around the shoulders.|Denediğim paltonun omuzları çok boldu.
medium|Can you remember what we agreed to bring?|Ne getirmeye karar verdiğimizi hatırlıyor musun?
medium|I’d already paid for the ticket when the ferry was cancelled.|Feribot seferi iptal edildiğinde biletin parasını çoktan ödemiştim.
medium|The unit will hold more if we add another shelf.|Bir raf daha eklersek raf ünitesi daha çok eşya alır.
medium|She gave me directions so I wouldn’t get lost.|Kaybolmamam için bana yolu tarif etti.
medium|We missed breakfast, so we bought something at the station.|Kahvaltıyı kaçırdığımız için istasyondan bir şeyler aldık.
medium|I’ll pick up some apples on my way home.|Eve dönerken biraz elma alacağım.
medium|The washing machine makes a strange noise when it spins.|Çamaşır makinesi sıkma yaparken tuhaf bir ses çıkarıyor.
medium|Would you mind taking your shoes off in the hallway?|Ayakkabılarını koridorda çıkarman mümkün mü?
medium|He wanted to find out why the heating had stopped.|Isıtmanın neden durduğunu öğrenmek istedi.
medium|We’ve kept the old mugs because they still come in handy.|Eski kupaları sakladık çünkü hâlâ işe yarıyorlar.
medium|This path is usually muddy after a night of heavy rain.|Gece şiddetli yağmur yağdıktan sonra bu patika genellikle çamurlu olur.
medium|Can I leave my bag here while I look around?|Etrafa bakarken çantamı burada bırakabilir miyim?
medium|The manager said that the shop would open late tomorrow.|Yönetici dükkânın yarın geç açılacağını söyledi.
medium|I was about to ring you when your message arrived.|Mesajın geldiğinde tam seni aramak üzereydim.
medium|Our neighbours are having their roof repaired next week.|Komşularımız gelecek hafta çatılarını tamir ettiriyorlar.
medium|The queue moved faster once another till opened.|Başka bir kasa açılınca kuyruk daha hızlı ilerledi.
medium|She hasn’t worn those boots since last winter.|O botları geçen kıştan beri giymedi.
medium|I took a photo so I’d remember where we met.|Nerede buluştuğumuzu hatırlamak için bir fotoğraf çektim.
medium|They didn’t bring coats because the forecast had been warm.|Hava tahmini sıcak gösterdiği için palto getirmediler.
medium|The bus driver told us to get off at the market.|Otobüs şoförü pazarda inmemizi söyledi.
medium|I’d prefer to finish this today rather than leave it overnight.|Bunu yarına bırakmaktansa bugün bitirmeyi tercih ederim.
medium|The radio was too quiet for me to hear the news.|Radyonun sesi haberleri duyamayacağım kadar kısıktı.
medium|I’ll help you carry the boxes after I finish lunch.|Öğle yemeğimi bitirince kutuları taşımana yardım edeceğim.
medium|We’ve set an extra place in case someone else comes.|Başka biri gelirse diye masada fazladan bir yer hazırladık.
medium|Did you find the little café that sells homemade cakes?|Ev yapımı kekler satan küçük kafeyi buldun mu?
medium|The bench was wet even though the rain had stopped.|Yağmur durmuş olmasına rağmen bank ıslaktı.
medium|My glasses must be somewhere in the living room.|Gözlüğüm oturma odasında bir yerde olmalı.
medium|They asked us not to block the entrance with bicycles.|Girişi bisikletlerle kapatmamamızı istediler.
medium|I don’t know if there’s enough room in the fridge.|Buzdolabında yeterince yer olup olmadığını bilmiyorum.
medium|We had to wait until the pavement was clear.|Kaldırım boşalana kadar beklemek zorunda kaldık.
medium|I’m going to label the boxes before putting them away.|Kutuları kaldırmadan önce etiketleyeceğim.
medium|Would you like me to save you a place in the queue?|Kuyrukta sana yer tutmamı ister misin?
medium|I haven’t seen the post arrive this morning.|Postanın bu sabah geldiğini görmedim.
medium|It’s worth checking the opening times before you go.|Gitmeden önce çalışma saatlerini kontrol etmekte fayda var.
medium|He bought a second-hand bicycle and repaired the brakes himself.|İkinci el bir bisiklet aldı ve frenlerini kendisi onardı.
medium|We agreed to meet at the station once the concert ended.|Konser bitince istasyonda buluşmaya karar verdik.
medium|A friend showed me how to fold the map properly.|Bir arkadaşım haritayı düzgün katlamayı gösterdi.
medium|I couldn’t work out which key opened the back door.|Arka kapıyı hangi anahtarın açtığını çözemedim.
medium|You’ll get a better view if you stand by the railing.|Korkuluğun yanında durursan daha iyi görürsün.
medium|The neighbours have been using our drive during the repairs.|Komşular onarım boyunca araç girişimizi kullanıyorlar.
medium|We ordered the soup after hearing what it was made with.|Çorbanın hangi malzemelerle yapıldığını öğrenince onu sipariş ettik.
medium|The garden centre closes earlier on Sundays than on weekdays.|Bahçe malzemeleri dükkânı pazar günleri hafta içinden daha erken kapanır.
medium|I found the missing glove inside my shopping bag.|Kayıp eldiveni alışveriş çantamın içinde buldum.
medium|If you see Jo, could you pass on the message?|Jo’yu görürsen mesajı iletebilir misin?
medium|The bakery sold out of rolls before we got there.|Biz varmadan fırındaki küçük ekmekler tükenmişti.
medium|She said she could take the parcel to the post office.|Paketi postaneye götürebileceğini söyledi.
medium|We’ve already put the chairs out for this evening.|Bu akşam için sandalyeleri çoktan çıkardık.
medium|Could you check whether the back door is locked?|Arka kapının kilitli olup olmadığını kontrol eder misin?
medium|By the time I arrived, everyone had ordered lunch.|Ben vardığımda herkes öğle yemeğini sipariş etmişti.
medium|We’re looking for a place to eat near the station.|İstasyon yakınında yemek yiyebileceğimiz bir yer arıyoruz.
medium|I left a spare key with the neighbour in case of trouble.|Bir sorun olursa diye komşuya yedek anahtar bıraktım.
medium|Did you remember to turn the heating off before leaving?|Ayrılmadan önce ısıtmayı kapatmayı hatırladın mı?
medium|The steps can be slippery when there’s frost on them.|Basamaklar üzerlerinde kırağı olduğunda kaygan olabilir.
hard|Although she was tired, she finished her homework.|Yorgun olmasına rağmen ödevini bitirdi.|Begin with the contrasting conjunction.|fac1d373-6d54-d5eb-68ee-7bb216e68a3b
hard|If I could, I would travel around the world.|Yapabilseydim dünyayı gezerdim.|Start with the condition.|449644a8-4ef9-1e56-eb86-4fd132084ea2
hard|She has never visited London before.|O daha önce hiç Londra'yı ziyaret etmedi.|Start with the subject, followed by has.
hard|Had I known about the roadworks, I would have taken the train.|Yol çalışmasından haberim olsaydı trene binerdim.
hard|Only after I checked the receipt did I notice the extra charge.|Fazladan ücreti ancak fişi kontrol ettikten sonra fark ettim.
hard|The hall, which had been closed for repairs, reopened on Monday.|Onarım nedeniyle kapalı olan salon pazartesi yeniden açıldı.
hard|Were the weather to improve, we could hold the meeting outdoors.|Hava düzelirse toplantıyı açık havada yapabiliriz.
hard|What surprised me most was how quickly the queue began to move.|Beni en çok şaşırtan, kuyruğun ne kadar çabuk ilerlemeye başlamasıydı.
hard|No sooner had we unpacked the boxes than the shelves began to sag.|Kutuları boşaltır boşaltmaz raflar bel vermeye başladı.
hard|Even if the market is busy, there should be room near the entrance.|Pazar kalabalık olsa bile girişin yakınında yer olmalı.
hard|Having checked the timetable twice, I was surprised to miss the bus.|Tarifeyi iki kez kontrol ettiğim hâlde otobüsü kaçırdığıma şaşırdım.
hard|Much as I enjoy cooking, I rarely have time on weekday evenings.|Yemek yapmayı çok sevsem de hafta içi akşamları nadiren vaktim oluyor.
hard|It was the delay at the station that made us miss lunch.|Öğle yemeğini kaçırmamıza istasyondaki gecikme neden oldu.
hard|The more carefully you measure the shelves, the less wood you waste.|Rafları ne kadar dikkatli ölçersen o kadar az ahşap israf edersin.
hard|Unless the parcel arrives before noon, I’ll have to rearrange the delivery.|Paket öğleden önce gelmezse teslimatı yeniden ayarlamam gerekecek.
hard|Had the notice been clearer, fewer people would have joined the wrong queue.|Duyuru daha açık olsaydı daha az kişi yanlış kuyruğa girerdi.
hard|What I hadn’t realised was that the footpath ended at the canal.|Fark etmediğim şey, patikanın kanalda sona ermesiydi.
hard|Once the kettle has boiled, let the water cool slightly before pouring.|Su ısıtıcıda kaynadıktan sonra dökmeden önce biraz soğumasını bekle.
hard|The parcel would have stayed dry if you had put it under cover.|Paketi korunaklı bir yere koysaydın kuru kalırdı.
hard|Not until the sun came out did the paving stones begin to dry.|Kaldırım taşları ancak güneş çıkınca kurumaya başladı.
hard|There’s little point in buying new jars while the old ones still seal properly.|Eski kavanozlar hâlâ düzgün kapanıyorken yenilerini almanın pek anlamı yok.
hard|Whoever takes the last bus should let the rest of us know.|Son otobüse kim binerse geri kalanımıza haber vermeli.
hard|I’d sooner wait outside than try to carry these trays through the crowd.|Bu tepsileri kalabalığın içinden taşımaktansa dışarıda beklemeyi tercih ederim.
hard|Although nobody objected at first, we eventually agreed to change the arrangement.|Başta kimse itiraz etmese de sonunda düzeni değiştirmeye karar verdik.
hard|So quietly did the door close that nobody heard us leave.|Kapı o kadar sessiz kapandı ki ayrıldığımızı kimse duymadı.
hard|It wasn’t until we reached the bridge that I noticed my missing scarf.|Eksik atkımı ancak köprüye vardığımızda fark ettim.
hard|Even though the instructions were brief, they explained everything we needed to do.|Talimatlar kısa olsa da yapmamız gereken her şeyi açıklıyordu.
hard|Having left my shopping list at home, I had to rely on memory.|Alışveriş listemi evde bıraktığım için belleğime güvenmek zorunda kaldım.
hard|The shorter route turned out to be slower, owing to the roadworks.|Yol çalışması yüzünden kısa güzergâhın daha yavaş olduğu ortaya çıktı.
hard|However many spare keys we make, someone always forgets to bring one.|Ne kadar çok yedek anahtar yaptırsak da biri hep anahtar getirmeyi unutuyor.
hard|I’d have brought a warmer jumper if I’d known we would sit outside.|Dışarıda oturacağımızı bilseydim daha sıcak tutan bir kazak getirirdim.
hard|The bowl is slightly chipped, but otherwise it is in excellent condition.|Kâsenin kenarı biraz kırılmış ama onun dışında durumu çok iyi.
hard|Given how little time we had, I was pleased with what we achieved.|Vaktimizin ne kadar az olduğu düşünülürse başardıklarımızdan memnun kaldım.
hard|If it hadn’t been for the signpost, we would have walked straight past.|Yön levhası olmasaydı doğruca önünden geçip giderdik.
hard|The bench beside the pond, where we usually sit, was being painted.|Göletin yanında genellikle oturduğumuz bank boyanıyordu.
hard|Since the first batch had burnt, we lowered the oven temperature for the second.|İlk parti yandığı için ikincisinde fırının sıcaklığını düşürdük.
hard|Rather than reschedule everything, we swapped the two appointments that clashed.|Her şeyi yeniden planlamak yerine çakışan iki randevunun yerini değiştirdik.
hard|It’s worth checking the postcode, as several streets here have similar names.|Posta kodunu kontrol etmeye değer çünkü burada birkaç sokağın adı birbirine benziyor.
hard|Neither the kettle nor the toaster worked after the circuit breaker tripped.|Sigorta attıktan sonra ne su ısıtıcısı ne de ekmek kızartma makinesi çalıştı.
hard|The note was tucked behind the clock, where I could hardly see it.|Not saatin arkasına sıkıştırılmıştı ve onu görmek çok zordu.
hard|I made a double portion, knowing that we’d have little time tomorrow.|Yarın vaktimizin az olacağını bildiğim için iki porsiyon hazırladım.
hard|Provided we catch the earlier ferry, there’ll be time for a walk.|Daha erken kalkan feribota yetişirsek yürüyüşe zamanımız olur.
hard|What matters is whether the paint has dried before we close the windows.|Önemli olan, pencereleri kapatmadan önce boyanın kuruyup kurumadığı.
hard|The road was reopened once the fallen branches had been cleared away.|Düşen dallar kaldırıldıktan sonra yol yeniden açıldı.
hard|Seldom have I seen the harbour as quiet as it was that morning.|Limanı o sabahki kadar sessiz nadiren görmüşümdür.
hard|The shelves, once fitted, will free up a surprising amount of floor space.|Raflar takıldığında zeminde şaşırtıcı ölçüde yer açılacak.
hard|Though I’d read the recipe carefully, I still forgot to preheat the oven.|Tarifi dikkatle okumuş olsam da fırını önceden ısıtmayı unuttum.
hard|Not only did Jo find the missing ticket, but she also found the receipt.|Jo hem kayıp bileti hem de fişi buldu.
hard|The earlier you tell me what has changed, the easier it is to help.|Neyin değiştiğini bana ne kadar erken söylersen yardım etmek o kadar kolay olur.
hard|It would have been simpler to carry the table round the back.|Masayı arka taraftan dolaştırarak taşımak daha kolay olurdu.
hard|Whatever you decide to bring, remember that there’s very little space in the boot.|Ne getirmeye karar verirsen ver, bagajda çok az yer olduğunu unutma.
hard|It wasn’t the noise itself that bothered me, but how long it continued.|Beni rahatsız eden sesin kendisi değil, ne kadar uzun sürdüğüydü.
hard|With the path still flooded, we decided to go round by the village.|Patika hâlâ su altında olduğu için köyün içinden dolaşmaya karar verdik.
hard|Had you mentioned the missing screws earlier, I could have brought some spares.|Eksik vidalardan daha önce bahsetseydin birkaç yedek getirebilirdim.
hard|The cabinet, though lighter than it looked, was awkward to carry downstairs.|Dolap göründüğünden hafif olsa da alt kata taşınması zordu.
hard|I’d rather have stayed longer, but the last bus left at eleven.|Daha uzun kalmayı tercih ederdim ama son otobüs saat on birde kalktı.
hard|Given that the tiles were loose, we avoided stepping near the edge.|Fayanslar gevşek olduğu için kenara yakın basmaktan kaçındık.
hard|Before you decide which colour to use, see how each one looks in daylight.|Hangi rengi kullanacağına karar vermeden önce her birinin gün ışığında nasıl göründüğüne bak.
hard|A neighbour offered to collect the parcel, saving me a trip across town.|Bir komşu paketi almayı teklif ederek beni şehrin öbür ucuna gitmekten kurtardı.
hard|Whether the doors open at six or seven, we can still eat beforehand.|Kapılar altıda da yedide de açılsa öncesinde yemek yiyebiliriz.
hard|It’s the uneven surface, rather than the weight, that makes the tray wobble.|Tepsiyi sallandıran, ağırlığı değil yüzeyin düz olmaması.
hard|Under no circumstances should you touch the tray without using oven gloves.|Hiçbir koşulda fırın eldiveni kullanmadan tepsiye dokunmamalısın.
hard|Now that the clocks have changed, we can get home before dark.|Saatler değiştiğine göre hava kararmadan eve varabiliriz.
hard|Having worked out the cost, we decided the repair was worth doing.|Maliyeti hesapladıktan sonra onarımı yaptırmaya değeceğine karar verdik.
hard|The chair creaked whenever I leaned back, suggesting that one joint was loose.|Arkama yaslandığımda sandalye gıcırdıyordu; bir bağlantısı gevşemiş olabilirdi.
hard|Even with the windows open, the room took hours to cool down.|Pencereler açık olmasına rağmen odanın serinlemesi saatler sürdü.
hard|Should the lights go out again, there’s a torch beside the fuse box.|Işıklar tekrar sönerse sigorta kutusunun yanında bir el feneri var.
hard|Not having heard from Elif, I assumed the arrangements were the same.|Elif’ten haber almayınca planın aynı kaldığını varsaydım.
hard|I could hardly believe how different the square looked without the market stalls.|Pazar tezgâhları olmadan meydanın ne kadar farklı göründüğüne inanamadım.
hard|The keys must have fallen out when I took my gloves off.|Eldivenlerimi çıkarırken anahtarlar düşmüş olmalı.
hard|The guests will be arriving before long, so let’s put the kettle on.|Misafirler birazdan gelir, su ısıtıcısını çalıştıralım.
hard|What began as a quick repair ended up taking the entire afternoon.|Hızlı bir tamirat olarak başlayan iş bütün öğleden sonrayı aldı.
hard|Had the baker opened on time, we would have bought the rolls there.|Fırın zamanında açılsaydı küçük ekmekleri oradan alırdık.
hard|Once you’ve checked which bolts are loose, tighten them in the suggested order.|Hangi cıvataların gevşek olduğuna baktıktan sonra onları önerilen sırayla sık.
hard|Despite being tired after the journey, we went straight out for a walk.|Yolculuktan sonra yorgun olmamıza rağmen hemen yürüyüşe çıktık.
hard|The hall was so crowded that we could barely get through the doorway.|Salon o kadar kalabalıktı ki kapıdan zar zor geçebildik.
hard|A full refund is available, provided you have kept the original receipt.|Orijinal fişi sakladıysan ödemenin tamamını geri alabilirsin.
hard|The rain having eased, we fetched the cushions and sat outside again.|Yağmur hafifleyince minderleri alıp yeniden dışarıya oturduk.
hard|If the room had been brighter, I wouldn’t have needed a reading lamp.|Oda daha aydınlık olsaydı okuma lambasına ihtiyacım olmazdı.
hard|There’s no use in hurrying now that the last collection has finished.|Son posta toplama saati geçtiğine göre acele etmenin faydası yok.
hard|I would have lent you my pump had I remembered to bring it.|Pompayı getirmeyi hatırlasaydım sana ödünç verirdim.
hard|The route took longer, partly because we stopped whenever the view opened up.|Yol daha uzun sürdü, bunun bir nedeni manzara açıldıkça durmamızdı.
hard|Those who arrive early can help arrange the tables before the others join us.|Erken gelenler diğerleri bize katılmadan önce masaları düzenlemeye yardım edebilir.
hard|In case the paint dries unevenly, leave a little aside for touching up.|Boya eşit kurumazsa rötuş yapmak için birazını ayır.
hard|So heavily had it rained that the garden paths were still under water.|Öyle şiddetli yağmur yağmıştı ki bahçe yolları hâlâ su altındaydı.
hard|What I couldn’t understand was why the bus had stopped short of the station.|Anlayamadığım şey, otobüsün neden istasyona varmadan durduğuydu.
hard|It’s unlikely that they’ll arrive before noon, given the disruption on the railway.|Tren hattındaki aksaklık nedeniyle öğleden önce varmaları pek olası değil.
hard|However small the room may be, it still gets plenty of light.|Oda ne kadar küçük olursa olsun bol ışık alıyor.
hard|The list, which I’d copied onto my phone, proved more useful than expected.|Telefonuma kopyaladığım liste beklediğimden daha işe yarar çıktı.
hard|Had it not been so windy, we’d have eaten lunch on the beach.|Hava bu kadar rüzgârlı olmasaydı öğle yemeğini sahilde yerdik.
hard|Regardless of who arrives first, we’ll start once all the chairs are set out.|Önce kimin geldiğine bakmadan bütün sandalyeler dizildiğinde başlayacağız.
hard|The handle came away in my hand, leaving the drawer firmly shut.|Kulp elimde kaldı ve çekmece sıkıca kapalı kaldı.
hard|As soon as I heard the announcement, I knew which platform to head for.|Anonsu duyar duymaz hangi perona gitmem gerektiğini anladım.
hard|I hadn’t expected the garden to look quite so different after a single week.|Bahçenin yalnızca bir hafta sonra bu kadar farklı görüneceğini beklemiyordum.
hard|It took longer to write the labels than it had to pack the boxes.|Etiketleri yazmak kutuları paketlemekten daha uzun sürdü.
hard|Had we read the small print, we would have chosen a different ticket.|Küçük yazıları okusaydık başka bir bilet seçerdik.
hard|I gave myself extra time so that I wouldn’t have to rush through breakfast.|Kahvaltıyı aceleye getirmemek için kendime fazladan zaman ayırdım.
hard|While the main road was being resurfaced, buses were diverted through the village.|Ana yol yeniden asfaltlanırken otobüsler köyün içinden yönlendirildi.
hard|The longer we spent comparing options, the clearer our priorities became.|Seçenekleri karşılaştırmaya ne kadar çok zaman ayırdıysak önceliklerimiz o kadar netleşti.
hard|We’d better take a map lest we lose our way after sunset.|Güneş battıktan sonra yolumuzu kaybetmemek için yanımıza harita alsak iyi olur.
$sentences$;
  written integer;
BEGIN
  IF NOT EXISTS (SELECT FROM public.games WHERE slug = 'sentence-scramble' AND is_active) THEN
    RAISE EXCEPTION 'Active Sentence Scramble catalogue record is required';
  END IF;

  WITH entries AS (
    SELECT string_to_array(line, '|') AS fields, position
    FROM regexp_split_to_table(trim(source, E'\n'), E'\n') WITH ORDINALITY AS lines(line, position)
  ), content AS (
    SELECT coalesce(fields[5]::uuid, md5('englishquest:sentence-scramble:solo:' || fields[1] || ':' ||
                 lower(rtrim(fields[2], '.!?')))::uuid) AS id,
           fields[1] AS difficulty,
           jsonb_strip_nulls(jsonb_build_object(
             'sentence', fields[2], 'translation', fields[3], 'hint', fields[4]
           ))::text AS payload,
           position::integer AS sort_order
    FROM entries
  )
  INSERT INTO public.game_items AS item (id, game_slug, room, name, sort_order, is_active)
  SELECT id, 'sentence-scramble', difficulty, payload, sort_order, true
  FROM content
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name, sort_order = EXCLUDED.sort_order, is_active = true
  WHERE item.game_slug = EXCLUDED.game_slug AND item.room = EXCLUDED.room;

  GET DIAGNOSTICS written = ROW_COUNT;
  IF written <> 300 OR (
    SELECT count(*) FROM (
      SELECT room FROM public.game_items WHERE game_slug = 'sentence-scramble' AND is_active
      GROUP BY room
      HAVING room IN ('easy', 'medium', 'hard') AND count(*) = 100
        AND count(DISTINCT lower(rtrim(name::jsonb->>'sentence', '.!?'))) = 100
    ) AS levels
  ) <> 3 OR (
    SELECT count(*) FROM public.game_items WHERE game_slug = 'sentence-scramble' AND is_active
  ) <> 300 THEN
    RAISE EXCEPTION 'Expected 300 unique active sentences, 100 per difficulty';
  END IF;
END
$import$;
