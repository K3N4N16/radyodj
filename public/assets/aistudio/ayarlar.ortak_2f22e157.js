/*
	Bu dosyanin icerigi, oyun ile ilgili genel (ortak) ayarlarin yapilmasi icindir.
	Not : Smiley eklerken virgullere ve karakter icerigine dikkat ediniz, mesela ":)" bu
			icerikle "<:)" bu icerik benzer oldugu icin, once karakter uzunlugu fazla olani yukari aliniz,
			aksi taktirde, bu ozellik, istemediginiz sekilde calisacaktir.
	Not : Fonksiyon veya degisken isimlerini degistirirseniz, oyun acilmayacaktir.
	Not : "BURADAN SONRAKI KISIMLARLA OYNAMAYINIZ..." ibaresinden sonraki kisimlarla oynamayiniz :)
	Not : NE YAPTIGINIZI BILMIYORSANIZ BU DOSYA ILE OYNAMAYINIZ.
*/
// Oyun sunucu adresi
window.AyarIP = "okeysin.mtroyun.com";

// Server a baglanilirken, SSL kullanilacak mi? (Ne yapt���n�z� bilmiyorsan�z burayla oynamay�n�z.)
window.AyarSSLAcik = true;

// Kulan�c� i�in oto ping (ping g�sterimi) a��ls�n m�.
window.AyarOtoPing = true;

// Buradaki de�er, OtoPing ayar� a��k ise; 20~60 sn aras� olabilir.
window.AyarOtoPingSure = 20;

// Oyun ile baglanti kurulamazsa, yeniden deneme panelinin cikacagi sure.
window.AyarOyunBaglantiSuresiMax = 15;

// sag/sol | yukari/asagi islevlerinde, scroll ne kadar kaydirilacak...
window.AyarTabKaydirSayi = 200;

// bu ayar acik olursa; odadaki giris cikilar gizlense bile adminler gorecektir.
window.AyarYetkiliGirCikGor = false;

window.AyarKayitFormIsim = false;
window.AyarKayitFormSehir = false;
window.AyarKayitFormDogum = false;
window.AyarKayitFormDogumYil = false;

// admin eklemelerinde kendisinde olmayan yetkiler DE gorunsun mu.
window.AyarAdminExtraYetkiGoster = false;

// Bu ayar sifirdan buyuk bir deger olursa, admin log kismindaki loglar, bu sayiya ulastiktan sonra,
// en bastan silinmeye baslayacak (yani belirtilen sayi kadar log tutulacak o anki nesne icerisinde)
window.AyarAdminMaxLogSatiri = 1000;

// admin panelde, arama kriterlerini, arama kritersiz bir listeleme yapildiginda temizleme ayari.
window.AyarAdminKriterTemizle = true;

// Masa icindeki geri sayim ic cemberinin renkleri.
window.AyarOkeyGeriSayimNormal = '#122b3a';
window.AyarOkeyGeriSayimSonCeyrek = '#046ba8'; // #0d4769

// Ozel mesajlarda, nickin yaninda saat gosterilmesi icin.
window.AyarOzelMesajSaatGoster = true;
// Masa mesajlarinda, nickin yaninda saat gosterilmesi icin.
window.AyarMasaMesajSaatGoster = true;
// Lobi mesajlarinda, nickin yaninda saat gosterilmesi icin.
window.AyarLobiMesajSaatGoster = false;

// Masalarda alinan puanlarin, lobide gosterimi yapilsin mi.
window.AyarAlinanPuanlarLobiGoster = true;

// Lobide, nick listesini gizleme/gosterme butonu aktif edilsin mi ?
window.AyarLobiNickleriGizleButonu = true;

// Kullan�c� engel listeleri; lobide de aktif olsun mu...
window.AyarEngelLobiAktif = true;

// Kullan�c� engel listeleri; lobide yetkililer i�in de ge�erli olsun mu...
// Yani su durumda, eger bu ayar true yapilirsa, kullanicilar, yetkilileri engellediklerinde, lobide
// yetkililerin de mesajlarini goremeyecekler...
window.AyarEngelLobiYetkiliEngellensin = false;

// E�er kullan�c� ayarlar�nda a��k ise, radyo otomatik �alma, uygulama i�in de aktif edilsin mi.
window.AyarUygulamadaOtoRadyoAktif = true;

// Istakanin ust sirasinda ortali sekilde yazi gorulmesi icin bu degiskeni kullanabilirsiniz.
// Bu ozelligi kullanmak istemiyorsaniz, basit sekilde, "" degerine esitleyebilirsiniz.
window.AyarIstakaYaziStr = "";

// PC modunda ekran genisliginin yuksekliginden cok daha fazla oldugu durumda yapilacak
// hesaplar icin gecislik/yukseklik minimum degeri. (WideScreen)
window.AyarWideEkranOrani = 2.28;

// WideScreen modu icin, okey taslarindan cikartim katsayi pixel carpani.
window.AyarWideEkranOkeyTasPx = 20;

// Otomatik font secimi icin, minimum height degerleri.
window.AyarFontOtoKMin = 450;
window.AyarFontOtoOMin = 650;

// Kucuk font kullanimlari icin, hesap katsayilari
window.AyarFontKMinPx = 9;
window.AyarFontKMaxPx = 32;
window.AyarFontKMinWidth = 240;
window.AyarFontKMaxWidth = 7680;

// Orta font kullanimlari icin, hesap katsayilari
window.AyarFontOMinPx = 11;
window.AyarFontOMaxPx = 40;
window.AyarFontOMinWidth = 240;
window.AyarFontOMaxWidth = 7680;

// Buyuk font kullanimlari icin, hesap katsayilari
window.AyarFontBMinPx = 14;
window.AyarFontBMaxPx = 60;
window.AyarFontBMinWidth = 240;
window.AyarFontBMaxWidth = 7680;

// Hosgeldiniz yazisi fontu icin, hesap katsayilari
window.AyarFontHGMinPx = 8;
window.AyarFontHGMaxPx = 32;
window.AyarFontHGMinWidth = 240;
window.AyarFontHGMaxWidth = 7680;

// Yazi alanlarindaki smileyler icin, hesap katsayilari
window.AyarIconSmileyYaziWdCarpan = 0.11;
window.AyarIconSmileyYaziHgCarpan = 0.11;
window.AyarIconSmileyYaziMinPx = 20;
window.AyarIconSmileyYaziMaxPx = 40;

// Masa listesi avatar iconlari icin, hesap katsayilari
window.AyarIconMLWdCarpan = 0.04;
window.AyarIconMLHgCarpan = 0.04;
window.AyarIconMLMinPx = 12;
window.AyarIconMLMaxPx = 30;

// Nick listesi avatar iconlari icin, hesap katsayilari
window.AyarIconNLWdCarpan = 0.04;
window.AyarIconNLHgCarpan = 0.04;
window.AyarIconNLMinPx = 12;
window.AyarIconNLMaxPx = 30;

// Kucuk icon kullanimlari icin, hesap katsayilari
window.AyarIconKWdCarpan = 0.05;
window.AyarIconKHgCarpan = 0.05;
window.AyarIconKMinPx = 14;
window.AyarIconKMaxPx = 32;

// Orta icon kullanimlari icin, hesap katsayilari
window.AyarIconOWdCarpan = 0.07;
window.AyarIconOHgCarpan = 0.07;
window.AyarIconOMinPx = 27;
window.AyarIconOMaxPx = 49;

// Buyuk icon kullanimlari icin, hesap katsayilari
window.AyarIconBWdCarpan = 0.07;
window.AyarIconBHgCarpan = 0.07;
window.AyarIconBMinPx = 32;
window.AyarIconBMaxPx = 64;

// Masa icerisindeki cerceveli nick kutusu (yatay) icin, hesap katsayilari
window.AyarMasaNickYatayWdCarpan = 0.2;
window.AyarMasaNickYatayHgCarpan = 0.2;
window.AyarMasaNickYatayMin = 120;
window.AyarMasaNickYatayMax = 250;

// Masa icerisindeki cerceveli nick kutusu (dikey) icin, hesap katsayilari
window.AyarMasaNickDikeyWdCarpan = 0.1;
window.AyarMasaNickDikeyHgCarpan = 0.3;
window.AyarMasaNickDikeyMin = 90;
window.AyarMasaNickDikeyMax = 250;

// Lobi Masa Listesindeki masalarin yukseklik hesabi icin, hesap katsayilari
window.AyarMasaListeMasaTekilHgMinPx = 160;
window.AyarMasaListeMasaTekilHgMaxPx = 370;
window.AyarMasaListeMasaTekilHgMinWidth = 240;
window.AyarMasaListeMasaTekilHgMaxWidth = 7680;

// Lobi avatar resmi icin, hesap katsayilari
window.AyarLobiAvatarPx = 30;
window.AyarLobiAvatarEkWd = 0.02;
window.AyarLobiAvatarEkHg = 0;

// Okey taslari icin, hesap katsayilari
// Not : Istaka, bu tas boyutlarina gore boyutlanir.
window.AyarOkeyTasWdCarpan = 0.048; // Xvw * Y => 8vw * 0.6 => 100vw * 0.08 * 0.6 => 100vw * 0.048
window.AyarOkeyTasHgCarpan = 0.032; // Xvh * Y => 8vh * 0.4 => 100vh * 0.08 * 0.4 => 100vh * 0.032
window.AyarOkeyTasWHOrani = 1.375; // Ta�lar�n (Height / Width) oran�...
window.AyarOkeyTasMinW = 20;
window.AyarOkeyTasMaxW = 64;

// Acilan El Dialogundaki Okey taslari icin, hesap katsayilari
// Not : Acilan El Dialogundaki Istaka, bu tas boyutlarina gore boyutlanir.
window.AyarOkeyAcilanElTasWdCarpan = 0.042; // Xvw * Y => 6vw * 0.7 => 100vw * 0.06 * 0.7 => 100vw * 0.042
window.AyarOkeyAcilanElTasHgCarpan = 0.018; // Xvh * Y => 6vh * 0.3 => 100vh * 0.06 * 0.3 => 100vh * 0.018
window.AyarOkeyAcilanElTasWHOrani = 1.375; // Ta�lar�n (Height / Width) oran�...
window.AyarOkeyAcilanElTasMinW = 15;
window.AyarOkeyAcilanElTasMaxW = 40;

// Mobil modda butonlarin yan�nda cikan oklarin genisligi (yanlarinda cikan nesneler, buna gore konumlandirilacaktir)
window.AyarMasaMobilOkYonuUzunlugu = 8;

// Uygulama Modunda Ekran Sabitleme Ayari;
// 0: Hem Yan Hem Duz
// 1: Sadece Yan
// 2: Sadece Duz
window.AyarUygulamaEkranSabitle = 0;

// Uygulama guncelleme icin kullanilacak versiyonlandirma. Burda yazilan integer degisken, uygulama ile birebir ayni
// versiyon olmalidir. uygulama ici guncellemeyi pasif kilmak icin bu ayari 0 (sifir) yapabilirsiniz.
window.AyarUygulamaVersiyonu = 0;

//hediye �ark� ayarlar�
window.HediyeCarki = 1; // 0 kapali, 1 a��k, 2 sadece admin ve goldlara a��k  


window.SmileFlood = 6;

window.pgonder = 0;
// Lobide Ho�geldiniz mesajlar�n�n listesi. Not, her bir eleman, nick parametreli bir fonksiyon olmak zorundad�r, yoksa hata olu�acakt�r.
window.AyarHazirMsjLobiListe = [
	"Merhaba, ho�geldiniz.",
	"Merhaba, iyi oyunlar dilerim.",
	"Ortama merhaba dedik mi?",
	"Ho�bulduk, iyi oyunlar.",
	"�eytan�n�z bol olsun. ",
	"Masam�za l�tfen 1 oyuncu",
	"Masam�za L�tfen 2 oyuncu",
	"Masam�za L�tfen 4. oyuncu",
	"Herkese benden �ay �akir'e Yok.",
	"Cuman�z m�barek olsun arkada�lar.",
	"Bayram�n�z m�barek olsun arkada�lar.",
	"Yanc� okeyin 14 numaral� ta��d�r.",
	"Kahvalt�dan sonra hemen d�nece�im.",
	"G�nayd�n arkada�lar.",
	"G�n�n�z�n iyi ge�mesi dile�i ile...",
	"Biraz i�lerim var, bitirip hemen d�nece�im.",
	"�yi oynad���m� s�ylemi�tim sizlere, inanmad�n�z.",
	"Yenilenlerin ellerini g�relim :)",
	"Hay�rl� haftalar.",
	"Hay�rl� hafta sonlar� dilerim.",
	"Kazananlar hi� hata yapmayanlar de�il, pes etmeyenlerdir.",
	"R�zgar�n nas�l esti�i fark etmez. fark yaratan, kanatlar�n�z� nas�l a�t���n�zd�r.",
	"Ve diyece�im o ki; A�K g�zel �ey... Sabr�n ve nasibin oldu�u s�rece...",
	"�yle birisi var ki ilk g�r��te de�il her g�r��te A�IK oluyorum."
];


window.AyarHazirMsjLobiNickListe = [
	function(gelenNick){ return "Merhaba " + gelenNick + ", ho�geldiniz."},
	function(gelenNick){ return "Ho�geldiniz " + gelenNick + ", keyifli oyunlar dilerim."},
	function(gelenNick){ return "Ho�geldiniz " + gelenNick + ", iyi oyunlar."},
	function(gelenNick){ return gelenNick + " Ho�geldiniz, iyi oyunlar."},
	function(gelenNick){ return gelenNick + " hadi kumda oyna :)"},
	function(gelenNick){ return "Ge�mi� olsun " + gelenNick},
	function(gelenNick){ return gelenNick + " Yenilen pehlivan okeye doymazm��."},
	function(gelenNick){ return gelenNick + " Sizin ile oyun oynamak ger�ekten keyif vericiydi..."},
	function(gelenNick){ return gelenNick + " Bizim masaya gelir misin?"},
	function(gelenNick){ return gelenNick + " 4. laz�m gelmek istersen buyur."},
	function(gelenNick){ return gelenNick + ", sana bizden ni�de gazozu :)"},
	function(gelenNick){ return gelenNick + " skor tabelas� yine beni yaz�yor"},
	function(gelenNick){ return gelenNick + " zafer pek bir �ey ��retmez, yenilgi �ok �ey ��retir."},
	function(gelenNick){ return gelenNick + " onurlu bir yenilgi, y�z k�zart�c� bir galibiyetten daha iyidir."},
	function(gelenNick){ return gelenNick + " Konu�mak bir ihtiya� olabilir; ama susmak bir sanatt�r."},
	function(gelenNick){ return gelenNick + " Hedefi olmayan bir gemiye hi� kimse yard�m edemez."},
	function(gelenNick){ return gelenNick + " Tesad�f bir ba�lang��t�r. Finali sen oynars�n, perdeyi kader kapat�r."},
	function(gelenNick){ return gelenNick + " Zafer Sabr�n �ocu�udur."},
	function(gelenNick){ return gelenNick + " toprak gibi sessiz oldu�um an bil ki; �im�ek gibi g�kte g�rl�yor feryad�m."}

];
window.AyarOnlineDurumMesgulMsjListe = [
	"-- Mesaj G�r�nmesin --",
	"Yemekteyim",
	"�al���yorum",
	"Yo�unum",
	"Rahats�z Etmeyin",
	"M�sait de�ilim",
	"Yay�nday�m",
	"Di�er (Belirtilmedi)"
];

window.AyarOnlineDurumUzaktaMsjListe = [
	"-- Mesaj G�r�nmesin --",
	"Uyuyorum",
	"Gelince Okurum",
	"Hemen D�nece�im",
	"Sohbete uygun de�ilim",
	"Bilgisayarda de�ilim",
	"Di�er (Belirtilmedi)"
];
window.AyarHazirMsjMasaListe = [
	"Masaya ho� geldiniz.",
	"Merhaba elin nas�l ?",
	"L�tfen biraz daha seri oynayal�m!",
	"Seri l�tfen!",
	"Tebrik ederim!",
	"Oyun i�in te�ekk�rler.",
	"Ticari bekleme yapmaa!",
	"Selam bol �anslar.",
	"Selam oturdu�um konum m�sait mi?",
	"okey bo�ta sa�lam ta�la!",
	"Kumarda kaybeden a�kda kazan�rm�s!"
];

// Masada Ho�geldiniz mesajlar�n�n listesi. Not, her bir eleman, nick parametreli bir fonksiyon olmak zorundad�r, yoksa hata olu�acakt�r.
window.AyarHazirMsjMasaNickListe = [
	function(gelenNick){ return "Ho�geldiniz " + gelenNick },
	function(gelenNick){ return gelenNick + " masaya ho� geldiniz." },
	function(gelenNick){ return gelenNick + " elin nas�l ?" },
	function(gelenNick){ return "L�tfen biraz daha seri oynayal�m " + gelenNick + "!" },
	function(gelenNick){ return gelenNick + " seri l�tfen!" },
	function(gelenNick){ return gelenNick + " Tebrik ederim!" },
	function(gelenNick){ return gelenNick + " oyun i�in te�ekk�rler." },
	function(gelenNick){ return gelenNick + "bekleme yapmazsan sevinirim!" },
	function(gelenNick){ return gelenNick+" bol �anslar." },
	function(gelenNick){ return gelenNick + " okey bo�ta sa�lam ta�la!" },
	function(gelenNick){ return gelenNick + " Kumarda kaybeden a�kda kazan�rm�s!" }
];


// Oda Lobisine ozel logo tanimlari.
window.AyarOdaLogoListe = [
	["covid", "_odalogo/muziklekal.png"],
	["Sevgililer G�n�", "_odalogo/sevgililergunu.png"],
        ["Yilbasi", "_odalogo/yilbasii.gif"],
        ["30agust", "_odalogo/30agsts.gif"],
        ["Bayrak", "_odalogo/bayrak.gif"],
        ["kurban3", "_odalogo/kurban3.jpeg"],
        ["MilliTakim", "_odalogo/millitakim.png"],
        ["cumhuriyet","https://resmim.net/cdn/2024/10/29/DSXxjy.gif"],
        ["Kurban Bayram�","_odalogo/kurbanbayrami.png"],
        ["cumhuriyett", "_odalogo/cumbrym.gif"]
];

// ��lenecek ismarlama listesi.
// UYARI : 25 adet ismarlama resmi tanimlanmalidir. Daha az veya fazla olursa, istenmeyen sonuclar dogurabilir.
// [No, Isim, IsmarlaStr, Resim]
window.AyarIsmarlaDef = "res/ismarla/kahve.png";
window.AyarIsmarlaListe = [
	[1,  "�ay", "�smarlad�. Afiyet olsun.", "res/ismarla/cay.png"],
	[2,  "Kahve", "�smarlad�. Afiyet olsun.", "res/ismarla/kahve.png"],
	[3,  "Pasta", "�smarlad�. Afiyet olsun.", "res/ismarla/pasta.png"],
	[4,  "kek", "�smarlad�. Afiyet olsun.", "res/ismarla/kek.png"],
	[5,  "durum", "�smarlad�. Afiyet olsun.", "res/ismarla/durum.gif"],
	[6,  "�ampanya", "�smarlad�. Afiyet olsun.", "res/ismarla/sampanya.png"],
	[7,  "S�t", "�smarlad�. Afiyet olsun.", "res/ismarla/sut.png"],
	[8,  "Portakal Suyu", "�smarlad�. Afiyet olsun.", "res/ismarla/portakalsuyu.png"],
	[9,  "meyve tabagi", "�smarlad�.Afiyet olsun ", "res/ismarla/meyve.png"],
	[10, "Dondurma", "�smarlad�. Afiyet olsun.", "res/ismarla/dondurma.png"],
	[11, "k�nefe", "�smarlad�. Afiyet olsun.", "res/ismarla/kunefe.png"],
	[12, "Bira", "�smarlad�. Afiyet olsun.", "res/ismarla/bira.png"],
	[13, "Tek Ta�", "hediye etti.", "res/ismarla/tektas.png"],
	[14, "Nazar Boncugu", "g�nderdi. Nazar Degmesin.", "res/ismarla/nazar.gif"],
	[15, "lahmacun.png", "�smarlad�. Kopun Bakalim.", "res/ismarla/lahmacu.png"],
	[16, "kadayif", "�smarlad�. Afiyet olsun.", "res/ismarla/kadayif.jpg"],
	[17, "lokum", "�smarlad�. Afiyet olsun.", "res/ismarla/lokum.png"],
	[18, "hamburger kola", "�smarlad�.Afiyet olsun.", "res/ismarla/hambur.png"],
	[19, "simit", "�smarlad�. Afiyet olsun.", "res/ismarla/simit.png"],
	[20, "cikolata", "Att�. Ge�mi� olsun (:", "res/ismarla/cklta.png"],
	[21, "Rak�", "�smarlad�. Afiyet olsun.", "res/ismarla/raki.png"],
	[22, "Terlik", "f�rlatt�.", "res/ismarla/terlik.gif"],
	[23, "cigkofte", " var, Huzur Var dedi (: .", "res/ismarla/cigkt.png"],
	[24, "Serpme Kahvalt�", "�smarlad�. Afiyet olsun.", "res/ismarla/serpmekahvalti.png"],
	[25, "kebab", "Ate� Etti.","res/ismarla/kebab.png"]
];

// ��lenecek smiley listesi.
window.AyarSmileyDef = "res/smiley.png";
window.AyarSmileyListe = [
	[":)","res/skype/smile.gif"],
	[":D","res/skype/laugh.gif"],
	[";)","res/skype/wink.gif"],
	[":P","res/skype/tongueout.gif"],
	["(bye)","res/skype/hi.gif"],
	[">:(","res/skype/angry.gif"],
	[":'(","res/skype/cry.gif"],
	[":(","res/skype/sad.gif"],
	[":o","res/skype/surprised.gif"],
	["(utanma)","res/skype/blush.gif"],
	["(hayal)","res/skype/dream.gif"],
	["(cene)","res/skype/ttm.gif"],
	["(uyku)","res/skype/tired.gif"],
	["(hasta)","res/skype/ill.gif"],
	["(selfie)","res/skype/selfie.gif"],
	[":*","res/skype/kiss.gif"],
	["(cool)","res/skype/cool.gif"],
	["(sigara)","res/skype/smoke.gif"],
	["(n)","res/skype/shake.gif"],
	["(y)","res/skype/nod.gif"],
	[":-)","res/skype/wonder.gif"],
	["(kahkaha)","res/skype/cwl.gif"],
	["(rofl)","res/skype/rofl.gif"],
	["(agla2)","res/skype/agla2.gif"],
	["(agzibagli)","res/skype/lipssealed.gif"],
	["(moral0)","res/skype/moral0.gif"],
	["(duvara)","res/skype/headbang.gif"],
	["(asik)","res/skype/inlove.gif"],
	["(alkis)","res/skype/clap.gif"],
	["(islik)","res/skype/islik.gif"],
	["(hih)","res/skype/donttalktome.gif"],
	["(ruj)","res/skype/ruj.gif"],
	["(boks)","res/skype/punch.gif"],
	[":L","res/skype/hungover.gif"],
	["(bezdim)","res/skype/facepalm.gif"],
	["(m)","res/skype/headphones.gif"],
	["(opucuk2)","res/skype/opucuk2.gif"],
	["(opucuk4)","res/skype/opucuk4.gif"],
	["(smile21)","res/skype/smile21.gif"],
	["(saskinn)","res/skype/saskinn.gif"],
	["(gkrpm)","res/skype/gkrpm.gif"],
	["(gzkpm)","res/skype/gzkrpma.gif"],
	["(dil4)","res/skype/dil4.gif"],
	["(ken8)","res/skype/ken8.gif"],
	["(kstm)","res/skype/kstm.gif"],
	["(anbr)","res/skype/anbr.gif"],
	["(smile18)","res/skype/smile18.gif"],
	["(dedkodu)","res/skype/dedkodu.gif"],
	["(oksa)","res/skype/oksa.gif"],
	["(dill4)","res/skype/dill4.gif"],
	["(yerimseni)","res/skype/yerimseni.gif"],
	["(tokat3)","res/skype/tokat3.gif"],
	["(drc)","res/skype/drc.jpg"],
	["(tepih)","res/skype/hashas.gif"],
	["(smile24)","res/skype/smile24.gif"],
	["(makys1)","res/skype/makys1.gif"],
	["(slm)","res/skype/slm.gif"],
	["(op)","res/skype/op.gif"],
	["(love3)","res/skype/love3.gif"],
	["<3","res/skype/heart.gif"],
	["(muscle)","res/skype/muscle.gif"],
	["(eg)","res/skype/eg.gif"],
	["(mucxs)","res/skype/lips.gif"],
	["(star)","res/skype/star.gif"],
	["(ckrdkk)","res/skype/ckrdk.gif"],
	["(bira)","res/skype/beer.gif"],
	["(cay)","res/skype/cay.gif"],
	["(kahve)","res/skype/oks16.gif"],
	["(pasta)","res/skype/cake.gif"],
	["(shmpnn)","res/skype/champagne.gif"],
	["(pen)","res/skype/penguin.gif"],
	["(kiss)","res/skype/penguinkiss.gif"],
	["(ens)","res/skype/ens.gif"],
	["(37a)","res/skype/37a.gif"],
	["(oyna3)","res/skype/oyna3.gif"],
	["(dansozzz)","res/skype/dansozzz.gif"],
	["(teytey)","res/skype/bhangra.gif"],
	["(pskanagr)","res/skype/pskanagr.gif"],
	["(dans)","res/skype/dance.gif"],
	["(oyna5)","res/skype/oyna5.gif"],
	["(psoyna4)","res/skype/psoyna4.gif"],
	["(arb)","res/skype/arb.gif"],
	["(oyna27)","res/skype/oyna27.gif"],
	["(dnns)","res/skype/dnns.gif"],
	["(oyna87)","res/skype/oyna87.gif"],
	["(dnszs01)","res/skype/dnszs01.gif"],
	["(psy4)","res/skype/psy4.gif"],
	["(ynkk)","res/skype/imj6.gif"],
	["(dnsm)","res/skype/oyna6.gif"],
	["(prra)","res/skype/prra.gif"],
	["(erkdl)","res/skype/knn3.gif"],
	["(oyna98)","res/skype/oyna98.gif"],
	["(mendill)","res/skype/mendil2.gif"],
	["(hly0142)","res/skype/hly0142.gif"],
	["(hahah1)","res/skype/hahah1.gif"],
	["(ddi)","res/skype/imj7.gif"],
	["(pendns)","res/skype/pendns.gif"],
	["(r61)","res/skype/r61.gif"],
	["(e8)","res/skype/e8.gif"],
	["(teyyoy)","res/skype/teyyoy.gif"],
	["(yna9)","res/skype/yna9.gif"],
	["(tey2)","res/skype/tey2.gif"],
	["(1a)","res/skype/1a.gif"],
	["(s33)","res/skype/s33.gif"],
	["(trampp)","res/skype/trampp.gif"],
	["(davul1)","res/skype/dvul11.gif"],
	["(ellr)","res/skype/alkiss.gif"],
	["(hop)","res/skype/handsinair.gif"],
	["(calbakalim)","res/skype/calbakalim.gif"],
	["(saz12)","res/skype/saz12.gif"],
	["(salincak)","res/skype/salincak.gif"],
	["(rock2)","res/skype/rock2.gif"],
	["(gitr)","res/skype/6a.gif"],
	["(r70)","res/skype/r70.gif"],
	["(tey)","res/skype/lang.gif"],
	["(horon5)","res/skype/horon5.gif"],
	["(r8)","res/skype/r8.gif"],
	["(dua)","res/skype/29a.gif"],
	["(kucak)","res/skype/hug.gif"],
	["(r3)","res/skype/r3.gif"],
	["(dvsnklp)","res/skype/dvsnklp.gif"],
	["(dvsnklp1)","res/skype/dvsnklp1.gif"],
	["(rnk1)","res/skype/imj2.gif"],
	["(cicek)","res/skype/flower.gif"],
	["(sasn)","res/skype/r60.gif"],
	["(papat)","res/skype/12a.gif"],
	["(pembekl7)","res/skype/pembekl7.gif"],
	["(pasa8)","res/skype/pasa8.gif"],
	["(frldkklp)","res/skype/frkdkklp.gif"],
	["(agul5)","res/skype/agul5.gif"],
	["(cpm)","res/skype/cpm.gif"],
	["(kdkalp)","res/skype/kdkalp.gif"],
	["(r58)","res/skype/r58.gif"],
	["(r59)","res/skype/r59.gif"],
	["(hll01)","res/skype/hll01.gif"],
	["(helal3)","res/skype/helal3.gif"],
	["(alkis77)","res/skype/alkis77.gif"],
	["(emegine)","res/skype/emegine.gif"],
	["(djmzk)","res/skype/djmzk.gif"],
	["(nt)","res/skype/nt.gif"],
	["(psyildiz)","res/skype/psyildiz.gif"],
	["(r54)","res/skype/r54.gif"],
	["(r51)","res/skype/r51.gif"],
	["(r52)","res/skype/r52.gif"],
	["(r53)","res/skype/r53.gif"],
	["(r55)","res/skype/r55.gif"],
	["(r56)","res/skype/r56.gif"],
	["(ppylr)","res/skype/ppylr.gif"],
	["(psyidizlar)","res/skype/psyidizlar.gif"],
	["(klp01)","res/skype/klp01.gif"],
	["(klpdn)","res/skype/klpdn.gif"],
    ["(x01)","res/skype/x01.gif"],
	["(kalpa1)","res/skype/kalpa1.gif"],
	["(klp09)","res/skype/klp09.gif"],
	["(ikiklp01)","res/skype/ikiklp01.gif"],
	["(ilove)","res/skype/ilove.gif"],
	["(012g)","res/skype/012.gif"],
	["(pshkirm)","res/skype/pshkirm.gif"],
	["(pasa6)","res/skype/pasa6.gif"],
	["(klpr)","res/skype/oks12.gif"],
	["(psynklp)","res/skype/psynklp.gif"],
	["(kalpyn)","res/skype/kalpyn.gif"],
	["(oklp)","res/skype/imj4.gif"],
	["(skalp)","res/skype/skalp.gif"],
	["(yskp)","res/skype/yskp.gif"],
	["(dans2)","res/skype/dans2.gif"],
	["(dans5)","res/skype/dans5.gif"],
	["(terlk)","res/skype/terlk.gif"],
	["(sprg)","res/skype/sprg.gif"],
	["(okybtk)","res/skype/okybtk.gif"],
	["(saklan2)","res/skype/saklan2.gif"],
	["(kstmsn)","res/skype/kstmsn.gif"],
	["(hstdl)","res/skype/hstdl.gif"],
	["(prmk1)","res/skype/prmk1.gif"],
	["(bes)","res/skype/bes.gif"],
	["(mzkps)","res/skype/mzkps.gif"],
	["(cakmak)","res/skype/cakmak.gif"],
	["(alev)","res/skype/alev.gif"],
	["(tsk)","res/skype/oks2.gif"],
	["(opucuk5)","res/skype/opucuk5.gif"],
	["(para)","res/skype/para.gif"],
	["(smile99)","res/skype/smile39.gif"],
	["(s42)","res/skype/s42.gif"],
	["(cckk)","res/skype/oks3.gif"],
	["(keyflidj)","res/skype/keyflidj.gif"],
	["(r4)","res/skype/r4.gif"],
	["(r18)","res/skype/r18.gif"],
	["(z38)","res/skype/z38.gif"],
	["(r15)","res/skype/r15.gif"],
	["(r14)","res/skype/r14.gif"],
	["(r11)","res/skype/r11.gif"],
	["(r1)","res/skype/r1.gif"],
	["(r9)","res/skype/r9.gif"],
	["(r5)","res/skype/r5.gif"],
	["(r2)","res/skype/r2.gif"],
	["(r6)","res/skype/r6.gif"],
	["(r20)","res/skype/r20.gif"],
	["(r10)","res/skype/r10.gif"],
	["(r21)","res/skype/r21.gif"],
	["(r22)","res/skype/r22.gif"],
	["(r24)","res/skype/r24.gif"],
	["(r25)","res/skype/r25.gif"],
	["(r26)","res/skype/r26.gif"],
	["(t8)","res/skype/t8.gif"],
	["(t16)","res/skype/t16.gif"],
	["(r27)","res/skype/r27.gif"],
	["(r28)","res/skype/r28.gif"],
	["(r29)","res/skype/r29.gif"],
	["(r32)","res/skype/r32.gif"],
	["(r33)","res/skype/r33.gif"],
	["(r34)","res/skype/r34.gif"],
	["(dns12)","res/skype/dns12.webp"],
	["(pasa13)","res/skype/pasa13.gif"],
	["(koppdn)","res/skype/koppdn.gif"],
	["(psoyna1)","res/skype/psoyna1.gif"],
	["(har92)","res/skype/har92.gif"],
	["(oynay4)","res/skype/oynay4.gif"],
	["(oyna97)","res/skype/oyna97.gif"],
	["(oyna26)","res/skype/oyna26.gif"],
	["(ysdd)","res/skype/ysdd.gif"],
	["(sdg)","res/skype/sdg.gif"],	
	["(defoll)","res/skype/defoll.gif"],
	["(dill)","res/skype/oks4.gif"],
	["(varto)","res/skype/varto.gif"],
	["(okss)","res/skype/okss.gif"],
	["(psoyna3)","res/skype/psoyna3.gif"],
	["(29)","res/skype/29.gif"],
	["(kfynd)","res/skype/imj9.gif"],
	["(oyna89)","res/skype/oyna89.gif"],
	["(oyna21)","res/skype/oyna21.gif"],
	["(pasa3)","res/skype/pasa3.gif"],
    ["(pasa10)","res/skype/pasa10.gif"],
    ["(hdss)","res/skype/newv7.gif"],
	["(dans24)","res/skype/dans24.gif"],
	["(har80)","res/skype/har80.gif"],
	["(har91)","res/skype/har91.gif"],
	["(easdf)","res/skype/easdf.gif"],
	["(oyna53)","res/skype/oyna53.gif"],
	["(oynke3)","res/skype/oynke3.gif"],
	["(oynke2)","res/skype/oynke2.gif"],
	["(oynay64)","res/skype/oynay64.gif"],
	["(prfk)","res/skype/prfk.gif"],
	["(dans38)","res/skype/dans38.gif"],
	["(yna2)","res/skype/yna2.gif"],
	["(frld)","res/skype/frld.gif"],
	["(blck)","res/skype/blck.gif"],
	["(yna5)","res/skype/yna5.gif"],
	["(yna7)","res/skype/yna7.gif"],
	["(pshostr)","res/skype/pshostr.gif"],
	["(yna6)","res/skype/yna6.gif"],
	["(yna4)","res/skype/yna4.gif"],
	["(pasa4)","res/skype/pasa4.gif"],
	["(yna13)","res/skype/yna13.gif"],
	["(oynke1)","res/skype/oynke1.gif"],
	["(t1)","res/skype/t1.gif"],
	["(t2)","res/skype/t2.gif"],
	["(t3)","res/skype/t3.gif"],
	["(t4)","res/skype/t4.gif"],
	["(t5)","res/skype/t5.gif"],
	["(t6)","res/skype/t6.gif"],
	["(t7)","res/skype/t7.gif"],
	["(t9)","res/skype/t9.gif"],
	["(sakir)","res/skype/sakir.gif"],
	["(t11)","res/skype/t11.gif"],
	["(t13)","res/skype/t13.gif"],
	["(t14)","res/skype/t14.gif"],
	["(t17)","res/skype/t17.gif"],
	["(t18)","res/skype/t18.gif"],
	["(t19)","res/skype/t19.gif"],
	["(t20)","res/skype/t20.gif"],
	["(t22)","res/skype/t22.gif"],
	["(xz9)","res/skype/xz9.gif"],
	["(xz6)","res/skype/xz6.gif"],
	["(xz14)","res/skype/xz14.gif"],
	["(xz10)","res/skype/xz10.gif"],
	["(xz7)","res/skype/xz7.gif"],
	["(xz33)","res/skype/xz33.gif"],
	["(xz4)","res/skype/xz4.gif"],
	["(xz18)","res/skype/xz18.gif"],
	["(xz12)","res/skype/xz12.gif"],
	["(zx3)","res/skype/zx3.gif"],
	["(xz8)","res/skype/xz8.gif"],
	["(xz1)","res/skype/xz1.gif"],
	["(xz17)","res/skype/xz17.gif"],
	["(zx15)","res/skype/zx15.gif"],
	["(xz2)","res/skype/xz2.gif"],
	["(xz16)","res/skype/xz16.gif"],
	["(xz13)","res/skype/xz13.gif"],
	["(xz22)","res/skype/xz22.gif"],
	["(xz23)","res/skype/xz23.gif"],
	["(xz24)","res/skype/xz24.gif"],
	["(xz25)","res/skype/xz25.gif"],
	["(xz26)","res/skype/xz26.gif"],
	["(xz27)","res/skype/xz27.gif"],
	["(v1)","res/skype/v1.gif"],
	["(v2)","res/skype/v2.gif"],
	["(v3)","res/skype/v3.gif"],
	["(v5)","res/skype/v5.gif"],
	["(v6)","res/skype/v6.gif"],
	["(v7)","res/skype/v7.gif"],
	["(v8)","res/skype/v8.gif"],
	["(v9)","res/skype/v9.gif"],
	["(v10)","res/skype/v10.gif"],
	["(v11)","res/skype/v11.gif"],
	["(v12)","res/skype/v12.gif"],
	["(v13)","res/skype/v13.gif"],
	["(v14)","res/skype/v14.gif"],
	["(v15)","res/skype/v15.gif"],
	["(v16)","res/skype/v16.gif"],
	["(v17)","res/skype/v17.gif"],
	["(v18)","res/skype/v18.gif"],
	["(v19)","res/skype/v19.gif"],
	["(v20)","res/skype/v20.gif"],
	["(v21)","res/skype/v21.gif"],
	["(v23)","res/skype/v23.gif"],
	["(v24)","res/skype/v24.gif"],
	["(v26)","res/skype/v26.gif"],
	["(v27)","res/skype/v27.gif"],
	["(v28)","res/skype/v28.gif"],
	["(v29)","res/skype/v29.webp"],
	["(v31)","res/skype/v31.gif"],
	["(xz28)","res/skype/xz28.gif"],
	["(xz29)","res/skype/xz29.gif"],
	["(xz31)","res/skype/xz31.gif"],
	["(xz32)","res/skype/xz32.gif"],
	["(t27)","res/skype/t27.gif"],
	["(t26)","res/skype/t26.gif"],
	["(e21)","res/skype/e21.gif"],
	["(nazarb)","res/skype/nazarr.gif"],
	["(bombb)","res/skype/bombb.gif"],
	["(kuss)","res/skype/25a.gif"],
	["(bayrak3)","res/skype/bayrak3.gif"],
	["(ziplk)","res/skype/zippk.gif"],
	["(at)","res/skype/at.gif"],
	["(smile80)","res/skype/smile80.gif"],
	["(kahkaha12)","res/skype/kahkaha12.gif"],
	["(smile7)","res/skype/smile7.gif"],
	["(kahkaha3)","res/skype/kahkaha3.gif"],
	["(ckkome)","res/skype/ckkome.gif"],
	["(trkklp)","res/skype/oks8.gif"],
	["(bayrk7)","res/skype/byrkk7.gif"],
	["(ayydz)","res/skype/ayydz.gif"],
	["(trkyby)","res/skype/trkyby.gif"],
	["(bayrakk11)","res/skype/bayrakk11.gif"],
	["(bayrak22)","res/skype/bayrak22.gif"],
	["(bayrak23)","res/skype/bayrak23.gif"],
	["(turrrkk)","res/skype/turrrkk.gif"]
	
];


window.AyarSmileySatirAdet = 9;
// Ozel masa numaralari icin, kose icon listesi
window.AyarMasaNumaraResimListe = [
	["Bir Numara", "_logoext/1numara.png"],
	["On Numara", "_logoext/10numara.png"],
	["Yuz Numara", "_logoext/100numara.png"],
	["Turkiye Bayragi", "_logoext/turkiyebayragi.png"],
	["Kalp - 1", "_logoext/kalp.png"],
	["Kalp - 2", "_logoext/kalp2.png"],
	["Kalp Bayrak", "_logoext/kalpbayrak.png"],
	["Sonsuzluk", "_logoext/sonszluk.png"],
	["Dudak Izi", "_logoext/dudakizi.png"],
	["Cicek", "_logoext/cicek.png"],
	["Kugu", "_logoext/kugu.png"],
	["Civciv", "_logoext/civciv.png"],
	["Nazar Boncugu", "_logoext/nazarboncugu.png"],
	["Zar", "_logoext/zar.png"],
	["1938", "_logoext/1938.png"],
	["Besiktas", "_logoext/besiktas.png"],
	["Galatasaray", "_logoext/galatasaray.png"],
	["Galatasaray - 2", "_logoext/gs.png"],
	["Fenerbahce", "_logoext/fenerbahce.png"],
	["Trabzonspor", "_logoext/trabzonspor.png"],
	["Kartlar", "_logoext/iskambil.png"],
	["Seytan", "_logoext/seytan1.png"],
	["Kalp Goz", "_logoext/kalpgozemoji.png"],
	["Kalp Goz Kedi", "_logoext/kalpgozkedi.png"],
	["Gulen Kalp 1", "_logoext/gulenkalp1.png"],
	["Gulen Kalp 2", "_logoext/gulenkalp2.png"],
	["Melek Kalp 1", "_logoext/melekkalp1.png"],
	["Melek Kalp 2", "_logoext/melekkalp2.png"],
	["Melek Emoji 1", "_logoext/melekemoji1.png"],
	["Melek Emoji 2", "_logoext/melekemoji2.png"]
];
// Ay Listesi
window.AyarAyListe = [
	"Ocak",
	"�ubat",
	"Mart",
	"Nisan",
	"May�s",
	"Haziran",
	"Temmuz",
	"A�ustos",
	"Eyl�l",
	"Ekim",
	"Kas�m",
	"Aral�k"
];

// Formlarda vs. gorunecek il adlari (ek il ekleyebilmeniz icin bu dosyaya konulmustur)
// Not : ilk eleman, default se�im eleman� olacak... (�ehir se�iniz, �ehriniz, vb. gibi)
// Not : Kullanici kaydiniz varsa, listenin su anki haliyle oynamayiniz, listenin sonuna
// 		 ekleme yapiniz. Yoksa, kullanici kayitlarinizda sehir karisikligi yasayabilirsiniz.
window.AyarIlListe = [
	"�ehir Se�iniz",
	"Adana",
	"Ad�yaman",
	"Afyonkarahisar",
	"A�r�",
	"Aksaray",
	"Amasya",
	"Ankara",
	"Antalya",
	"Ardahan",
	"Artvin",
	"Ayd�n",
	"Bal�kesir",
	"Bart�n",
	"Batman",
	"Bayburt",
	"Bilecik",
	"Bing�l",
	"Bitlis",
	"Bolu",
	"Burdur",
	"Bursa",
	"�anakkale",
	"�ank�r�",
	"�orum",
	"Denizli",
	"Diyarbak�r",
	"D�zce",
	"Edirne",
	"Elaz��",
	"Erzincan",
	"Erzurum",
	"Eski�ehir",
	"Gaziantep",
	"Giresun",
	"G�m��hane",
	"Hakk�ri",
	"Hatay",
	"I�d�r",
	"Isparta",
	"��el (Mersin)",
	"�stanbul",
	"�zmir",
	"Karab�k",
	"Karaman",
	"Kars",
	"Kastamonu",
	"Kayseri",
	"K�r�kkale",
	"K�rklareli",
	"K�r�ehir",
	"Kilis",
	"Kocaeli",
	"Konya",
	"K�tahya",
	"Malatya",
	"Manisa",
	"Kahramanmara�",
	"Mardin",
	"Mu�la",
	"Mu�",
	"Nev�ehir",
	"Ni�de",
	"Ordu",
	"Osmaniye",
	"Rize",
	"Sakarya",
	"Samsun",
	"Siirt",
	"Sinop",
	"Sivas",
	"��rnak",
	"Tekirda�",
	"Tokat",
	"Trabzon",
	"Tunceli",
	"�anl�urfa",
	"U�ak",
	"Van",
	"Yalova",
	"Yozgat",
	"Zonguldak"
];

// Formlarda vs. gorunecek ulke adlari (ek ulke ekleyebilmeniz icin bu dosyaya konulmustur)
// Not : ilk eleman, "kesinlikle" T�rkiye olmak zorundad�r, yoksa kay�t formlar�nda s�k�nt� ya�ars�n�z.
// Not : Kullanici kaydiniz varsa, listenin su anki haliyle oynamayiniz, listenin sonuna
// 		 ekleme yapiniz. Yoksa, kullanici kayitlarinizda �kle karisikligi yasayabilirsiniz.
window.AyarUlkeListe = [
	"T�rkiye",
	"ABD Virgin Adalar�",
	"Afganistan",
	"Aland Adalar�",
	"Almanya",
	"Amerika Birle�ik Devletleri",
	"Amerika Birle�ik Devletleri K���k D�� Adalar�",
	"Amerikan Samoas�",
	"Andora",
	"Angola",
	"Anguilla",
	"Antarktika",
	"Antigua ve Barbuda",
	"Arjantin",
	"Arnavutluk",
	"Aruba",
	"Avrupa Birli�i",
	"Avustralya",
	"Avusturya",
	"Azerbaycan",
	"Bahamalar",
	"Bahreyn",
	"Banglade�",
	"Barbados",
	"Bat� Sahara",
	"Belize",
	"Bel�ika",
	"Benin",
	"Bermuda",
	"Beyaz Rusya",
	"Bhutan",
	"Bilinmeyen veya Ge�ersiz B�lge",
	"Birle�ik Arap Emirlikleri",
	"Birle�ik Krall�k",
	"Bolivya",
	"Bosna Hersek",
	"Botsvana",
	"Bouvet Adas�",
	"Brezilya",
	"Brunei",
	"Bulgaristan",
	"Burkina Faso",
	"Burundi",
	"Cape Verde",
	"Cebelitar�k",
	"Cezayir",
	"Christmas Adas�",
	"Cibuti",
	"Cocos Adalar�",
	"Cook Adalar�",
	"�ad",
	"�ek Cumhuriyeti",
	"�in",
	"Danimarka",
	"Dominik",
	"Dominik Cumhuriyeti",
	"Do�u Timor",
	"Ekvator",
	"Ekvator Ginesi",
	"El Salvador",
	"Endonezya",
	"Eritre",
	"Ermenistan",
	"Estonya",
	"Etiyopya",
	"Falkland Adalar� (Malvinalar)",
	"Faroe Adalar�",
	"Fas",
	"Fiji",
	"Fildi�i Sahilleri",
	"Filipinler",
	"Filistin B�lgesi",
	"Finlandiya",
	"Fransa",
	"Frans�z Guyanas�",
	"Frans�z G�ney B�lgeleri",
	"Frans�z Polinezyas�",
	"Gabon",
	"Gambia",
	"Gana",
	"Gine",
	"Gine-Bissau",
	"Granada",
	"Gr�nland",
	"Guadeloupe",
	"Guam",
	"Guatemala",
	"Guernsey",
	"Guyana",
	"G�ney Afrika",
	"G�ney Georgia ve G�ney Sandwich Adalar�",
	"G�ney Kore",
	"G�ney K�br�s Rum Kesimi",
	"G�rcistan",
	"Haiti",
	"Heard Adas� ve McDonald Adalar�",
	"Hindistan",
	"Hint Okyanusu �ngiliz B�lgesi",
	"Hollanda",
	"Hollanda Antilleri",
	"Honduras",
	"Hong Kong SAR - �in",
	"H�rvatistan",
	"Irak",
	"�ngiliz Virgin Adalar�",
	"�ran",
	"�rlanda",
	"�spanya",
	"�srail",
	"�sve�",
	"�svi�re",
	"�talya",
	"�zlanda",
	"Jamaika",
	"Japonya",
	"Jersey",
	"Kambo�ya",
	"Kamerun",
	"Kanada",
	"Karada�",
	"Katar",
	"Kayman Adalar�",
	"Kazakistan",
	"Kenya",
	"Kiribati",
	"Kolombiya",
	"Komorlar",
	"Kongo",
	"Kongo Demokratik Cumhuriyeti",
	"Kosta Rika",
	"Kuveyt",
	"Kuzey Kore",
	"Kuzey Mariana Adalar�",
	"K�ba",
	"K�rg�zistan",
	"Laos",
	"Lesotho",
	"Letonya",
	"Liberya",
	"Libya",
	"Liechtenstein",
	"Litvanya",
	"L�bnan",
	"L�ksemburg",
	"Macaristan",
	"Madagaskar",
	"Makao S.A.R. �in",
	"Makedonya",
	"Malavi",
	"Maldivler",
	"Malezya",
	"Mali",
	"Malta",
	"Man Adas�",
	"Marshall Adalar�",
	"Martinik",
	"Mauritius",
	"Mayotte",
	"Meksika",
	"Mikronezya Federal Eyaletleri",
	"Moldovya Cumhuriyeti",
	"Monako",
	"Montserrat",
	"Moritanya",
	"Mozambik",
	"Mo�olistan",
	"Myanmar",
	"M�s�r",
	"Namibya",
	"Nauru",
	"Nepal",
	"Nijer",
	"Nijerya",
	"Nikaragua",
	"Niue",
	"Norfolk Adas�",
	"Norve�",
	"Orta Afrika Cumhuriyeti",
	"�zbekistan",
	"Pakistan",
	"Palau",
	"Panama",
	"Papua Yeni Gine",
	"Paraguay",
	"Peru",
	"Pitcairn",
	"Polonya",
	"Portekiz",
	"Porto Riko",
	"Reunion",
	"Romanya",
	"Ruanda",
	"Rusya Federasyonu",
	"Saint Helena",
	"Saint Kitts ve Nevis",
	"Saint Lucia",
	"Saint Pierre ve Miquelon",
	"Saint Vincent ve Grenadinler",
	"Samoa",
	"San Marino",
	"Sao Tome ve Principe",
	"Senegal",
	"Sey�eller",
	"Sierra Leone",
	"Singapur",
	"Slovakya",
	"Slovenya",
	"Solomon Adalar�",
	"Somali",
	"Sri Lanka",
	"Sudan",
	"Surinam",
	"Suriye",
	"Suudi Arabistan",
	"Svalbard ve Jan Mayen",
	"Svaziland",
	"S�rbistan",
	"S�rbistan-Karada�",
	"�ili",
	"Tacikistan",
	"Tanzanya",
	"Tayland",
	"Tayvan",
	"Togo",
	"Tokelau",
	"Tonga",
	"Trinidad ve Tobago",
	"Tunus",
	"Turks ve Caicos Adalar�",
	"Tuvalu",
	"T�rkmenistan",
	"Uganda",
	"Ukrayna",
	"Umman",
	"Uruguay",
	"Uzak Okyanusya",
	"�rd�n",
	"Vanuatu",
	"Vatikan",
	"Venezuela",
	"Vietnam",
	"Wallis ve Futuna",
	"Yemen",
	"Yeni Kaledonya",
	"Yeni Zelanda",
	"Yunanistan",
	"Zambiya",
	"Zimbabve"
];
/* BURADAN SONRAKI KISIMLARLA OYNAMAYINIZ... */
// y�l giri�i olmadan g�n ve ay giri�i istememeliyiz.
if (window.AyarKayitFormDogumYil == false)
	window.AyarKayitFormDogum = false;
window.AyarJSOK = true; // Bu kismi degistirmeyiniz...
