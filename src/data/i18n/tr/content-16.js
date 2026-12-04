/* Texte complet des articles (A-038) : chargé seulement sur une page d'article. */
export default {
  "syncrush-tips": [
    {
      "type": "p",
      "text": "SYNCRUSH tek bir şey ister: ızgaradaki her çekirdeği TARGET değerine getir. Darbenin girdiği her çekirdek bir puan kazanır, yani her hamle kalıcıdır. En hızlı oyuncular en çok kaydıranlar değil, hareket etmeden önce rotayı görenlerdir. Süre bitmeden daha fazla ızgarayı nasıl senkronize edeceğin aşağıda."
    },
    {
      "type": "h2",
      "text": "İlk hamleden önce ızgarayı oku"
    },
    {
      "type": "p",
      "text": "Yeni bir ızgara geldiğinde bir saniye ayır. Kehribar çekirdeklerin hâlâ geçişe ihtiyacı var ve sayılarının altındaki noktalar tam olarak kaç tane olduğunu söyler. Mor çekirdekler zaten fazla gitmiştir; ızgarada onları aşağı çekecek ters çeviriciler yoksa yeni bir ızgarada nadiren görürsün. En çok geçiş isteyen çekirdekleri bul: rotan onlardan birkaç kez geçmek zorunda, bu yüzden muhtemelen etraflarında gidip gelecek."
    },
    {
      "type": "ul",
      "items": [
        "Noktaları say: her çekirdeğin hâlâ ihtiyaç duyduğu geçişler onlardır.",
        "İki ya da daha fazla geçiş isteyen çekirdekler rotanın kalbidir.",
        "Artık geçişe ihtiyacı olmayan bir çekirdekten kaçın ya da bir ters çeviriciyle aşağı çek.",
        "Darbe bulunduğu kareden başlar ve o kare başlangıçta puan kazanmaz."
      ]
    },
    {
      "type": "h2",
      "text": "Rotayı sondan planla"
    },
    {
      "type": "p",
      "text": "Her ızgara çözülmüş bir tahtadan geriye yürünerek üretilir, bu yüzden geriye doğru düşünmek de işe yarar. Darbenin hangi çekirdekte bitmesi gerektiğini kendine sor: genellikle en çok geçiş isteyen çekirdekte, çünkü ona en sonda ulaşabilirsin. Sonra zaten dolu bir çekirdekten geçmeden oraya giden rotayı kur. 3 x 3 ızgaralarda rotanın tamamını çoğu zaman tek bakışta görebilirsin."
    },
    {
      "type": "h2",
      "text": "PERFECT kombolar için PAR'ı tuttur"
    },
    {
      "type": "p",
      "text": "Hamle sayacının yanındaki küçük sayı PAR'dır, yani en kısa çözümün uzunluğu. Izgarayı bu kadar hamlede çözersen PERFECT alırsın: daha fazla süre, bir UNDO daha ve x8'e kadar çıkan bir kombo çarpanı. PAR'ın üstündeki tek bir ızgara bile komboyu x1'e düşürür, bu yüzden uzun bir oyunda kombo hızdan daha değerlidir. Rotanın yanlış olduğunu fark edersen devam etmek yerine kötü hamleleri UNDO ile geri al."
    },
    {
      "type": "ul",
      "items": [
        "Bir hamleyi geri almak PAR'a sayılmaz, RESET sayılır.",
        "Her PERFECT bir UNDO yeniler, en fazla beşe kadar.",
        "Oyunun sonlarında x8'deki bir PERFECT, x1'deki hızlı bir ızgaradan çok daha değerlidir."
      ]
    },
    {
      "type": "h2",
      "text": "Özel çekirdekleri kullan"
    },
    {
      "type": "p",
      "text": "Çizgili ters çevirici çekirdekler her geçişte bir puan kaybeder: diğer çekirdekleri doldurmadan ızgarayı geçmek için köprü olarak ya da mor bir çekirdeği aşağı çekmek için kullan. Çift çekirdekler geçiş başına iki puan kazanır, bu yüzden yarı kadar ziyaret yeterlidir. Kilitli çekirdeklerin sayılmadan önce kilidi kırmak için bir ilk geçişe ihtiyacı vardır. Duvarlar ızgarayı ikiye böler, bir çift portal da darbeyi bir yandan öbür yana atlatır: portala girmek puan eklemez, yani bedava bir kısayoldur."
    },
    {
      "type": "h2",
      "text": "OVERLOAD ızgaralarından sağ çık"
    },
    {
      "type": "p",
      "text": "Her beşinci ızgara bir OVERLOAD'dur. Saat bir buçuk kat hızlı akar ve ızgara daha büyüktür, ama her puan iki katı değerindedir ve onu geçince fazladan bir FREEZE ve bir HINT kazanırsın. FREEZE kullanmanın tam zamanı budur: saati altı saniye durdurur ve bu çoğu zaman tüm rotayı sakince planlamaya yeter. Bir sonraki OVERLOAD için her zaman en az bir FREEZE sakla."
    },
    {
      "type": "h2",
      "text": "HINT'i ve ikinci şansı akıllıca kullan"
    },
    {
      "type": "p",
      "text": "HINT doğru bir rotanın sonraki adımını gösterir; yoldan çıktıysan önce seni son doğru hamlene geri götürür. İki ipucuyla başlarsın, bitince isteğe bağlı bir reklam izleyerek bir tane daha alabilirsin, oyun başına üç kez. Saat sıfıra indiğinde, oyun başına bir reklam izleyerek ızgaranı, skorunu ve kombonu koruyup 20 saniye geri de alabilirsin. Sonra meydan okuma bağlantını paylaş ve bir arkadaşın aynı ızgaraları denesin."
    }
  ]
}
