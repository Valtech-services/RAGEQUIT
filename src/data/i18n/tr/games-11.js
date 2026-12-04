export default {
  "syncrush": {
    "description": "SYNCRUSH, zamana karşı oynanan ücretsiz bir neon sayı bulmacasıdır. Parlayan bir enerji darbesini reaktör çekirdeklerinden oluşan bir ızgarada yönlendirirsin ve darbenin girdiği her çekirdek bir puan kazanır. Her ızgaranın amacını bir saniyede anlarsın ama ustalaşmak için çok oynaman gerekir: tüm çekirdekleri aynı değere, tahtanın üstünde büyük rakamlarla gösterilen TARGET değerine getir. Son çekirdek de eşitlendiğinde tüm ızgara bir ışık patlamasıyla senkronize olur, yeni bir ızgara kayarak gelir ve saate süre eklenir. Oyun telefonda, tablette ve bilgisayarda tarayıcında çalışır, indirme gerekmez.\n\nRenkler her şeyi anlatır. Kehribar renkli bir çekirdek hâlâ hedefin altındadır ve sayısının altındaki küçük noktalar kaç geçiş daha gerektiğini gösterir. Mor bir çekirdek hedefi aşmıştır: içinden bir kez fazla geçmişsindir. Yeşil bir çekirdek senkronizedir. Her hamle bir çekirdeğe bir şey eklediği için asıl bulmaca rotadır: hangi çekirdeklerden iki kez geçeceğin, hangilerine yalnızca bir kez dokunacağın ve nerede bitireceğin. Her ızgara çözülmüş bir tahtadan geriye doğru kurulur; bu yüzden her zaman bir çözümü vardır ve oyun en kısa rotayı bilir. Bu hamle sayısına PAR denir.\n\nİlerledikçe yeni çekirdekler gelir. Çizgili ters çevirici çekirdekler her geçişte puan kazanmak yerine bir puan kaybeder. Çift çekirdekler iki puan kazanır. Kilitli çekirdeklerin sayılmadan önce kilidi kırmak için bir ilk geçişe ihtiyacı vardır, büyük ızgaralarda duvarlar yolu keser ve 4 x 4 tahtalarda bir çift portal darbeyi ızgaranın bir yanından öbür yanına gönderir. Izgara 3 x 3'ten 4 x 4'e büyür, bazı geç boss ızgaraları 5 x 5'e ulaşır. Her yeni çekirdek türü, saat beklerken kısa bir açıklamayla tanıtılır.\n\nSaat senin canındır. Bir oyun 45 saniyeyle başlar, çözülen her ızgara 10 saniye ekler ve toplam asla 60'ı geçmez. Bir ızgarayı PAR içinde çözersen PERFECT alırsın: daha fazla süre, bir UNDO daha ve x8'e kadar çıkan bir kombo. PAR'ı aşarsan kombo x1'e düşer. Her beşinci ızgara bir OVERLOAD'dur: saat bir buçuk kat hızlı akar, puanlar ikiye katlanır ve onu geçince fazladan bir FREEZE ve bir HINT kazanırsın. Dört güç sana yardım eder: UNDO bir hamleyi geri alır, HINT sonraki adımı gösterir, FREEZE saati altı saniye durdurur ve RESET ızgarayı baştan başlatır.\n\nClassic'te, neredeyse ilk ızgaradan itibaren daha büyük ızgaralar ve daha az süreyle Hard'da ya da o gün tüm oyuncuların aynı ızgaraları aldığı Daily'de oyna. Saat sıfıra indiğinde, oyun başına bir kez isteğe bağlı bir reklam izleyerek ızgaranı, skorunu ve kombonu koruyup 20 saniye geri alabilirsin. En iyi skorun Ragequit Arcade sıralamasına girer, bir meydan okuma bağlantısı da bir arkadaşına tamamen aynı ızgaraları ve geçmesi gereken skorunu gönderir.",
    "controls": "Kaydır ya da birkaç hamleyi art arda yapmak için parmağını ızgarada sürükle veya darbeyi bir kare ilerletmek için komşu bir çekirdeğe dokun. Bilgisayarda ok tuşlarını, WASD ya da ZQSD kullan. Geri almak için U veya Backspace, ipucu için H, saati dondurmak için F, ızgarayı baştan başlatmak için R ve duraklatmak için P tuşuna bas. Süre bitmeden tüm çekirdekleri TARGET değerine getir.",
    "seo": {
      "title": "SYNCRUSH - Ücretsiz neon sayı bulmacası | Ragequit Arcade",
      "metaDescription": "SYNCRUSH'ı ücretsiz oyna: neon bir darbeyi ızgarada yönlendir, geçtiğin her çekirdeğe +1 ekle ve süre bitmeden hepsini senkronize et.",
      "faq": [
        {
          "q": "SYNCRUSH nasıl oynanır?",
          "a": "Parlayan bir darbeyi ızgarada çekirdekten çekirdeğe hareket ettirirsin. Girdiği her çekirdek bir puan kazanır. Tüm çekirdekleri tahtanın üstünde gösterilen TARGET değerine getirdiğinde ızgara senkronize olur: puan ve süre kazanır, sonraki ızgaraya geçersin. Saat sıfıra indiğinde oyun biter."
        },
        {
          "q": "Çekirdeklerin renkleri ne anlama geliyor?",
          "a": "Kehribar, çekirdeğin hâlâ hedefin altında olduğu anlamına gelir; sayının altındaki noktalar kaç geçiş daha gerektiğini gösterir. Mor, hedefi aştığı anlamına gelir. Yeşil, senkronize olduğu anlamına gelir. Çizgili mercan renkli çekirdekler ters çeviricidir ve her geçişte bir puan kaybeder."
        },
        {
          "q": "PAR nedir ve nasıl PERFECT alırım?",
          "a": "Her ızgara çözülmüş bir tahtadan üretilir, bu yüzden oyun onu çözmenin en kısa rotasını bilir: bu hamle sayısı PAR'dır. Izgarayı PAR kadar ya da daha az hamlede çözersen PERFECT alırsın; ekstra süre, bir UNDO daha kazanır ve kombo çarpanını x8'e kadar yükseltirsin. RESET kullanmak, oynadığın hamleleri sayıya ekler."
        },
        {
          "q": "Her ızgaranın çözümü var mı?",
          "a": "Evet. Her ızgara, tamamen senkronize bir tahtadan darbeyi geriye yürüterek kurulur, bu yüzden her zaman en az bir çözüm vardır. Takılırsan UNDO son hamleni geri alır, RESET ızgarayı baştan başlatır ve HINT doğru bir rotanın sonraki adımını gösterir."
        },
        {
          "q": "OVERLOAD ızgaraları nedir?",
          "a": "Her beşinci ızgara bir OVERLOAD'dur. Saat bir buçuk kat hızlı akar, ızgara daha büyük ve zordur, her puan iki katı değerindedir. Onu geçersen süre, oyunun geri kalanı için bir FREEZE ve bir HINT daha kazanırsın."
        },
        {
          "q": "UNDO, HINT, FREEZE ve RESET ne işe yarar?",
          "a": "UNDO bir hamleyi geri alır ve her PERFECT sana bir tane geri verir, en fazla beşe kadar. HINT sonraki adımı gösterir: ikiyle başlarsın, bitince isteğe bağlı bir reklam izleyerek bir tane daha alabilirsin, oyun başına üç kez. FREEZE saati altı saniye durdurur. RESET ızgarayı başlangıç hâline döndürür."
        },
        {
          "q": "Classic, Hard ve Daily modları nedir?",
          "a": "Classic küçük 3 x 3 ızgaralarla başlar ve özel çekirdekleri tek tek tanıtır. Hard, zorluk eğrisinde daha ileriden başlar; neredeyse baştan 4 x 4 ızgaralar ve özel çekirdekler vardır, ızgara başına süre de daha azdır. Daily o gün tüm oyunculara aynı ızgaraları verir. Her modun kendi sıralaması vardır."
        },
        {
          "q": "SYNCRUSH ücretsiz mi, mobilde çalışıyor mu?",
          "a": "SYNCRUSH tamamen ücretsizdir, indirme gerektirmez ve telefonda, tablette ve bilgisayarda tarayıcıda çalışır. Dikey oynamak için tasarlandı: dokunmatik ekranda kaydır, sürükle ya da dokun, bilgisayarda klavyeyi kullan. En iyi skorunu sıralamaya yazdırmak için ücretsiz bir Ragequit Arcade profiliyle giriş yap."
        },
        {
          "q": "Bir arkadaşıma meydan okuyabilir miyim?",
          "a": "Evet. Oyunun sonunda meydan okuma düğmesine dokunarak bir bağlantı paylaş. Arkadaşın tamamen aynı ızgaraları aynı modda oynar ve senin skorun geçmesi gereken hedef olarak gösterilir."
        }
      ]
    }
  }
}
