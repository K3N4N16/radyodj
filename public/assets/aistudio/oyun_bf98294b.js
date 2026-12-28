//MtrOyun Oyun JS Written By Metaren
//Revize
function modulAcik(kod) {
   var liste = String((mydata.lobidata && mydata.lobidata.moduller) || '');
    return liste.toUpperCase().split(',').map(function(v){ return v.trim(); }).indexOf(String(kod).toUpperCase()) !== -1;
}
var engineURL = window.AyarIslemBetigi,Mtrv97,sid = '',mydata = {},ws,skomuter = "Mtr697",sunucuURL ='',device= "",cversiyon = '',AHgSt = "Misafir-",lgtik =0,pstr = " Say�",kaldire=[],mfilt = {"durum":"0","gosterge":"0","renkli":"0","esli":"0","duello":"0","speed":"0"},mfiltB = {"durum":"0","mtipi":"0","esli":"0","duello":"0","speed":"0"},alfabe = "AaBbCc��DdEeFfGg��HhI��iJjKkLlMmNnOo��PpQqRrSs��TtUu��VvWwXxYyZz0123456789",Ktaslar = [],Kkartlar=[],preloadedImages=[],preloadedI = [],baseUrl='',baseUrlA='';
async function MtrStart()
{
Mtrv97 = OyunVersion;
mydata.finger="0";	
await fingerP();
if(baseUrl)
{
var wPath = window.location.pathname;
var kesP = wPath.lastIndexOf('/') + 1;
wPath = wPath.substring(0, kesP);
baseUrlA = baseUrl + wPath;
}
if("undefined" === typeof $)
{
document.getElementById("TarayiciGuncelle").classList.add("show");
return false;
}	
var c = Math.round(new Date().getTime() / 1E3);
if (0 < ServerSaat && 0 < c) {
var H = 86400;
//if (c < ServerSaat - H || c > ServerSaat+H) {document.getElementById("SaatYanlis").classList.add("show");return false;}
}	
	
if(!navigator.cookieEnabled)
{
document.getElementById("CookieKapali").classList.add("show");
return false;	
}	
medyayukle();
}
//mydata.finger="0";	
$('document').ready(function()
{
fingerP();	
});

function OyB()
{
sunucuURL=window.AyarIP;
mydata.isM = false;
mydata.isM = deviceType();
mydata.dkr= dekranc();
mydata.scrH = SBoy();
mydata.scrW = SEn();
mydata.H = Boy();
mydata.W = En();
window.radyo = document.getElementById("sesRadyoCnt");
$("div.Mtr24").css("background-size", "100% 100%"); 
$("#OkeyIstakaSolDiv").attr("style","background-image: url(" + baseUrlA+ "res/okey/IstakaSol.png?ver="+Mtrv97+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;");
$("#OkeyIstakaUstSira").attr("style","background-image: url(" + baseUrlA+ "res/okey/IstakaOrta1.png?ver="+Mtrv97+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;");
$("#OkeyIstakaAltSira").attr("style","background-image: url(" + baseUrlA+ "res/okey/IstakaOrta2.png?ver="+Mtrv97+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;");
$("#OkeyIstakaSagDiv").attr("style","background-image: url(" + baseUrlA+ "res/okey/IstakaSag.png?ver="+Mtrv97+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;");
$("#OkeyIstakaAltDiv").attr("style","background-image: url(" + baseUrlA+ "res/okey/IstakaAlt.png?ver="+Mtrv97+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;");
$('input#MasaScrollKaydir').prop("checked",true);
$('#OzelScrollKaydir').prop("checked",true);
$("div.OkeyTasAlaniCerceve").attr("style","background-image: url(" + baseUrlA+ "res/okey/tarka.png?ver="+Mtrv97+"); background-size: 96% 100%; background-repeat: no-repeat; background-position: center center;");
$("#OkeyTasAlaniAt").attr("style","background-image: url(" + baseUrlA+ "res/okey/tarka.png?ver="+Mtrv97+"); background-size: 96% 100%; background-repeat: no-repeat; background-position: center center;");
$("#OkeyTasAlaniAl2").attr("style","background-image: url(" + baseUrlA+ "res/okey/tarka.png?ver="+Mtrv97+"); background-size: 96% 100%; background-repeat: no-repeat; background-position: center center;");
$("#OkeyTasAlaniAl1").attr("style","background-image: url(" + baseUrlA+ "res/okey/tarka.png?ver="+Mtrv97+"); background-size: 96% 100%; background-repeat: no-repeat; background-position: center center;");
$("#OkeyTasAlaniAl").attr("style","background-image: url(" + baseUrlA+ "res/okey/tarka.png?ver="+Mtrv97+"); background-size: 96% 100%; background-repeat: no-repeat; background-position: center center;");
$("#OkeyTasAlaniCek").attr("style","position: relative; background-image: url(" + baseUrlA+ "res/okey/tokey.png?ver="+Mtrv97+"); background-size: 96% 100%; background-repeat: no-repeat; background-position: center center; display: none;");
$("#OkeyTasAlaniGosterge").attr("style","position: relative; background-image: url(" + baseUrlA+ "res/okey/tokey.png?ver="+Mtrv97+"); background-size: 96% 100%; background-repeat: no-repeat; background-position: center center; display: none;");
$(".OkeyTasAlaniCerceve").attr("style",'background-image: url("' + baseUrlA+ 'res/okey/tarka.png?ver='+Mtrv97+'"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;');
$("#AnaAvatarDivAsagiOk").attr("style",'background-image: url("' + baseUrlA+ 'res/oyun/icon_asagiok.png?ver='+Mtrv97+'"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;');
$("#OkeyTasAlaniAt").hide();
$("#OkeyTasAlaniAl").hide();
$("#OkeyTasAlaniAl1").hide();
$("#OkeyTasAlaniAl2").hide();
$("#OkeyIstakaUstSira").empty();	
$("#modalOkeyAcilanEl").find("#OkeyIstakaUstSira").empty();
$("#OkeyIstakaAltSira").empty();		
$("#modalOkeyAcilanEl").find("#OkeyIstakaAltSira").empty();
if(mydata.isM)$("#AnaButonGenislet").closest("div").addClass("Gizli");
var nesne = "",nesne1="",nesneM="",nesneM1="";
for(var i=0;i<30;i++)
{
if(i<15)
{
nesne+= '<div id="Nesne'+i+'" class="sagtik OkeyTasBoyutu OkeyTaslarCerceve OkeyTaslarBos" style="background-image: url(' + baseUrlA+ 'res/okey/tbos.png?ver='+Mtrv97+'); background-size: 96% 100%; background-repeat: no-repeat; background-position: center center; position: relative;">&nbsp;</div>';
nesne1+= '<div id="Nesne'+i+'" class="OkeyTasBoyutuAcilanEl OkeyTaslarCerceve" style="min-width:5px !important;background-image: url(' + baseUrlA+ 'res/okey/tbos.png?ver='+Mtrv97+'); background-size: 96% 100%; background-repeat: no-repeat; background-position: center center; position: relative;">&nbsp;</div>';
}
else
{
nesneM+= '<div id="Nesne'+i+'" class="sagtik OkeyTasBoyutu OkeyTaslarCerceve OkeyTaslarBos" style="background-image: url(' + baseUrlA+ 'res/okey/tbos.png?ver='+Mtrv97+'); background-size: 96% 100%; background-repeat: no-repeat; background-position: center center; position: relative;">&nbsp;</div>';
nesneM1+= '<div id="Nesne'+i+'" class="OkeyTasBoyutuAcilanEl OkeyTaslarCerceve" style="min-width:5px !important;background-image: url(' + baseUrlA+ 'res/okey/tbos.png?ver='+Mtrv97+'); background-size: 96% 100%; background-repeat: no-repeat; background-position: center center; position: relative;">&nbsp;</div>';
}
}
$("#OkeyIstakaUstSira").append(nesne);	
$("#modalOkeyAcilanEl").find("#OkeyIstakaUstSira").append(nesne1);
$("#OkeyIstakaAltSira").append(nesneM);	
$("#modalOkeyAcilanEl").find("#OkeyIstakaAltSira").append(nesneM1);

$("#modalOkeyAcilanEl").find("#OkeyIstakaSolDiv").attr("style","background-image: url(" + baseUrlA+ "res/okey/IstakaSol.png?ver="+Mtrv97+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;");
$("#modalOkeyAcilanEl").find("#OkeyIstakaUstSira").attr("style","background-image: url(" + baseUrlA+ "res/okey/IstakaOrta1.png?ver="+Mtrv97+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;");
$("#modalOkeyAcilanEl").find("#OkeyIstakaAltSira").attr("style","background-image: url(" + baseUrlA+ "res/okey/IstakaOrta2.png?ver="+Mtrv97+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;");
$("#modalOkeyAcilanEl").find("#OkeyIstakaSagDiv").attr("style","background-image: url(" + baseUrlA+ "res/okey/IstakaSag.png?ver="+Mtrv97+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;");
$("#modalOkeyAcilanEl").find("#OkeyIstakaAltDiv").attr("style","background-image: url(" + baseUrlA+ "res/okey/IstakaAlt.png?ver="+Mtrv97+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;");
$.each(window.AyarUlkeListe, function(index){ 
$("#DlgInpUlke").append('<option value="'+index+'">'+window.AyarUlkeListe[index]+'</option>');					
});
$("#DlgInpDogumAy").append('<option value="0">Ay Se�in</option>');	
$.each(window.AyarAyListe, function(index) 
				{
$("#DlgInpDogumAy").append('<option value="'+(index+1)+'">'+window.AyarAyListe[index]+'</option>');					
});
var d = new Date();
var n = d.getFullYear();
b = n-100;
for(var ii=n;ii>b;ii--)
{
$("#DlgInpDogumYil").append('<option value="'+ii+'">'+ii+'</option>');					
}
$("#DlgInpSehirDiv2,#DlgInpSehirDiv1").remove();
$("#AnaButonAyarlarim").attr("tooltip","Ayarlar�m");
$("#AnaButonSalonlar").attr("tooltip","Salon Listesine Geri D�n");
$("#AnaButonProfil").attr("tooltip","Profilim");
$("#AnaButonBildirimler").attr("tooltip","Bildirimler");
$("#AnaButonGenislet").attr("tooltip","Tam Ekran Yap");
$("#SalonYukariButonDiv").attr("tooltip","Sohbeti Geni�let");
$("#SalonAsagiButonDiv").attr("tooltip","Sohbeti Daralt");
var touchtime = 0;
$(document).on("mousedown",function(e)
{
var targe = e.target;
if(!$(targe).hasClass("SmileyClassIc") && !$(targe).hasClass("SmileyClass") && $(targe).attr("id") !="IconImg" )$("div#GulNesneDiv").addClass("Gizli");
if(!$(targe).hasClass("IsmarlaClassIc") && $(targe).attr("id") != "IsmarlaMenu")$("div#IsmarlaNesneDiv").addClass("Gizli");
});
$(document).on('click','body',function(event){
$("#AnaUstBildirimDlgAlt").addClass("Gizli");    
$("#AnaButonBildirimler").removeClass("PanelAktifButon");   
$("#dropdownnotifyButton").addClass("Gizli");    
$("#Amenu").removeClass("PanelAktifButon");   
if(!$("#AnaUstDurumDlgAlt").hasClass("Gizli")){$(".AnaUstPanelHG").click();}
});
$(document).on("keydown",function(e)
{
try{
if(e.keyCode === 13 )	
{
if($("#alertmodal.show").length>0)
{
$("#alertmodal").find("#DlgButonTamam").trigger("click");	
return;	
}	
if($(".modal.show").length>0)
{
$(".modal.show").find("#DlgButonTamam").trigger("click");	
}	
}	
if ($(e.target).closest("input")[0]) {
 return true;
 }	
if($(".modal.show").length>0)
{	
$(".modal.show").find("input:first").focus();
return;
}	
var bdt = $(".tabAktif").find("#TabIDDiv").text();
if(bdt.indexOf("lobi")<0 && bdt.indexOf("masa")<0 && bdt.indexOf("private")<0 && bdt.indexOf("admin")<0) return;
if(bdt=="lobi*")bdt="lobi0";
mydata.pencere[bdt].find(".Mtr562").focus();
}
catch(e){};
});
var element = document.getElementById('html5menu');
$.contextMenu({
selector: '.SalonNickListeTekil',
className: 'iw-contextMenu iw-created iw-cm-menu iw-curMenu OrtaFont',
autoHide: false,
trigger: 'right',
reposition: false,
items: {},
build:function(optf){
var aa = strInt(mydata.lobidata.yetkib);
var ab = strInt(mydata.lobidata.yetkib2);
var yer="";
var pdiv = $(optf).parent().attr("id");	
if(pdiv=="MasaNickler")yer="masa";
if(pdiv=="DavetNickler"){return false;}
var pdiv = $(optf).find("#SalonNickListeNickDiv").text();
this.items= {};
var masano = "";
var bmasa = "";
var bmyet=0;
if(yer=="masa")
{
masano = 	$(optf).closest(".Tab").attr("id");
masano = masano.split("masa")[1];
bumasa = mydata.masadata[masano];
if(bumasa.op == mydata.kull)bmyet=1;
if(bmyet==1 || mydata.lobidata.yetkis>1)
{
this.items.masaat = {"name":"Masadan At"};	
this.items.masaban = {"name":"Masadan Banla"};	
}
}
this.items.ozel = {"name":"�zele Git"};
this.items.hmenu = {"name":"Nick - H�zl� Men�"};
if(mydata.frendlist.filter(function(s){return s.kim == pdiv}).length>0)
{
this.items.frenddel = {"name":"Arkada� Kald�r"};
}
else
{
this.items.frendadd = {"name":"Arkada� Ekle"};
}
this.items.frendlist = {"name":"Arkada� Listeniz"};
if(mydata.engelist.filter(function(s){return s.kim == pdiv}).length>0)
{
this.items.engelles = {"name":"Engel Kald�r"};
}
else
{
this.items.engelle = {"name":"Engelle"};
}
this.items.engelist = {"name":"Engel Listeniz"};
if(yer=="masa")
{
this.items.ismarla = {"name":"Masada Ismarla"};
}
else
{
this.items.ismarla = {"name":"Lobide Ismarla"};
}
var pgacik = 1;
if("undefined" !== typeof window.pgonder && window.pgonder == 0) pgacik = 0;
if(strInt(mydata.lobidata.yetkis)>4)pgacik = 1;
if(pgacik==1 && mydata.gitip!=1)this.items.pgonder = {"name":"Puan G�nder"};
if(aa>1)this.items.mgoster = {"name":"Masa Durumu G�ster"};
if((aa & 65536)!==0)this.items.kill = {"name":"Sunucudan At (Kill)"};
if((aa & 131072)!==0) this.items.sus = {"name":"Sustur","items":{"sustur":{"name":"Sustur (S�reli)"},"susturs":{"name":"Sustur (S�resiz)"},"susturac":{"name":"Sustur A�"}}};
if((aa & 32)!==0) this.items.prem = {"name":"Premium","items":{"premle":{"name":"S�reli Premium"},"premles":{"name":"S�resiz Premium"},"premkaldir":{"name":"Premium �ptal Et"}}};
if((aa & 4096)!==0) this.items.ban = {"name":"Ban Men�s�","items":{"banla":{"name":"Banla (S�reli)"}}};
if((aa & 4096)!==0 &&  (aa & 8192)!==0) this.items.ban.items.banlas = {"name":"Banla (S�resiz)"};
if(ab>1)
{
this.items.ext = {"name":"Extra ��lemler"};
this.items.ext.items = {};
if((ab & 4)!==0) this.items.ext.items.ipbak = {"name":"�p Adresine Bak"};
if((ab & 4)!==0) this.items.ext.items.ipbul = {"name":"Ayn� IP'leri Bul"};
if((ab & 4)!==0) this.items.ext.items.ipbulv = {"name":"Ayn� IP'leri Bul (Vt)"};	
if((ab & 2)!==0) this.items.ext.items.tarayici = {"name":"Taray�c� Bilgisini G�ster"};	
this.items.ext.items.girisz = {"name":"Giri� Zaman�"};
if((ab & 8)!==0) this.items.ext.items.islemsiz = {"name":"��lem Yapmama S�resi"};	
}
},
callback: function(itemKey, opt){ 
 var tikuser = $(opt.$trigger).find("#SalonNickListeNickDiv").text();
var yer="";
if($(opt.$trigger).parent().attr("id")=="MasaNickler")yer="masa";
if(itemKey == "ozel")ozelac(tikuser,1);
if(itemKey == "hmenu")nickmenu(tikuser,yer);
else if(itemKey == "masaat"){
masano = 	$(opt.$trigger).closest(".Tab").attr("id");
masano = masano.split("masa")[1];	
dialogonay(tikuser+" Kullan�c�s�n� masadan atmak istedi�inize emin misiniz?","Onay",function(){
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"MASA"},{"prm":"MASADANAT"},{"prm":masano},{"prm":tikuser}]}));	
})
}
else if(itemKey == "masaban"){
masano = 	$(opt.$trigger).closest(".Tab").attr("id");
masano = masano.split("masa")[1];	
dialogonay(tikuser+" Kullan�c�s�n� masadan banlamak istedi�inize emin misiniz?","Onay",function(){
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"MASA"},{"prm":"MASADANBANLA"},{"prm":masano},{"prm":tikuser}]}));	
})
}
else if(itemKey == "frendadd"){frendadd(tikuser);}
else if(itemKey == "frenddel"){frenddel(tikuser);}
else if(itemKey=="frendlist"){frendliste();}
else if(itemKey == "engelle"){engelles(tikuser);}
else if(itemKey == "engelles"){engelles(tikuser);}
else if(itemKey=="engelist"){engellist();}
else if(itemKey=="pgonder"){
dialoginput(tikuser+" Puan G�nder","Ka� Puan",function(Js){
if(Js=="")
{
var rutext = "Puan Girmediniz.";
dialoguyari(rutext, "Hata",null);
return false;	
}
if(isNaN(Js))
{
var rutext = "Puan Giri�i Say� Olmal�";
dialoguyari(rutext, "Hata",null);
return false;	
}
if(Js<strInt(1E4))
{
var rutext = "Puan en az 10000 olmal�";
dialoguyari(rutext, "Hata",null);
return false	
}
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"PUANAKTAR"},{"prm":tikuser},{"prm":Js}]}));	
$("#modalInput").find("#DlgButonKapat").trigger("click");
})
}
else if(itemKey=="ismarla"){
$("#modalIsmarlaNick").addClass("show");
masano ="";
if(yer=="masa")
{
masano = 	$(opt.$trigger).closest(".Tab").attr("id");
masano = masano.split("masa")[1];	
$("#modalIsmarlaNick").find("#modalbaslik").html("Masada Nicke Ismarla");
$("#modalIsmarlaNick").find("#descriptionStr").html("Masada �smarla : "+tikuser);
}
else
{	
$("#modalIsmarlaNick").find("#modalbaslik").html("Lobide Nicke Ismarla");
$("#modalIsmarlaNick").find("#descriptionStr").html("Lobide �smarla : "+tikuser);
}
$("#modalIsmarlaNick").find("#DlgButonKapat, #DlgButonIptal").off("click");
$("#modalIsmarlaNick").find("#DlgButonKapat, #DlgButonIptal").on("click",function(){$("#modalIsmarlaNick").removeClass("show")});	
$("#modalIsmarlaNick").find("#descriptionStr2").html("<div></div>");
var idivm = $("#modalIsmarlaNick").find("#descriptionStr2").find("div");
idivm.html('<div id="IsmarlaMenu" class="butonYesil butonText OrtaFont">Bilgiler</div><div style="clear: both;"></div>');
var sml=1;
$.each(window.AyarIsmarlaListe, function(index) 
{
var img = window.AyarIsmarlaListe[index][3];
var mdiv = 	$("#IskeletIsmarlaIcon").clone();
mdiv.removeClass("Gizli");
mdiv.removeAttr("id");
mdiv.find('#IconImg').attr("src",baseUrlA + img+"?ver="+Mtrv97);
mdiv.on("click",function()
{
if(yer=="masa")
{
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"MASA"},{"prm":"ISMARLA"},{"prm":masano},{"prm":"3"},{"prm":index},{"prm":tikuser}]}));	}	
else
{	
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"USER"},{"prm":"ISMARLA"},{"prm":"1"},{"prm":index},{"prm":tikuser}]}));	
}
$("#modalIsmarlaNick").removeClass("show");
});
idivm.append(mdiv);
if(sml>4) {idivm.append('<div style="clear: both;"></div>');sml=0;}
sml++;
});
}
else if(itemKey=="mgoster"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASADURUMUGOSTER"},{"prm":tikuser}]}));	
}
else if(itemKey=="kill"){
dialoginput(tikuser+" - Sunucudan At (Kill)","Sebep",function(Js){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"KILLAT"},{"prm":tikuser},{"prm":Js}]}));
$("#modalInput").find("#DlgButonKapat").trigger("click");	
});	
}
else if(itemKey=="sustur"){
$("#modalInputSureli").addClass("show");
$("#modalInputSureli").find("#modalbaslik").html(tikuser+" - S�reli Sustur");
$("#modalInputSureli").find("#DlgButonKapat, #DlgButonIptal").off("click");
dpicker($("#modalInputSureli").find("#DlgInputSureTarih"));
timepicker($("#modalInputSureli").find("#DlgInputSureSaat"));
$("#modalInputSureli").find("#DlgInputSureStr").val("");
$("#modalInputSureli").find("#DlgInputDiv").html("Sebep:");
var dty = (new Date().getTime()/1E3);
$("#modalInputSureli").find("#DlgInputSureTarih").val(btarihcevir(dty));
$("#modalInputSureli").find("#DlgInputSureSaat").val(bsaatcevir(dty+3600));
$("#modalInputSureli").find("#DlgButonKapat, #DlgButonIptal").on("click",function(){$("#modalInputSureli").removeClass("show")});
$("#modalInputSureli").find("#DlgButonTamam").off("click");
$("#modalInputSureli").find("#DlgButonTamam").on("click",function(){
var S = $("#modalInputSureli").find("#DlgInputSureStr").val();
var D = $("#modalInputSureli").find("#DlgInputSureTarih").val();
D1 = D.split(".");
D = D1[2]+"-"+D1[1]+"-"+D1[0]; 
var T = $("#modalInputSureli").find("#DlgInputSureSaat").val();
var DT = D+" "+T;
var st = (new Date(DT).getTime()/1E3);
if(S=="")
{
dialoguyari("L�tfen sebep belirtiniz","Hata",function(){$("#modalInputSureli").find("#DlgInputSureStr").focus()});
return;
}
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"EKLE"},{"prm":tikuser},{"prm":S},{"prm":st}]}));
$("#modalInputSureli").removeClass("show");
});
}
else if(itemKey=="susturs"){
dialoginput(tikuser+" - S�resiz Sustur","Sebep",function(S){
if(S=="")
{
dialoguyari("L�tfen sebep belirtiniz","Hata",function(){$("#modalInput").find("#DlgInputStr").focus()});
return;
}
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"EKLE"},{"prm":tikuser},{"prm":S},{"prm":"0"}]}));
$("#modalInput").find("#DlgButonKapat").trigger("click");	
})	
}
else if(itemKey=="susturac")
{
dialogonay(tikuser+" kullan�c�s�n�n susturmas� a��ls�n m�?","Onay",function(){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"SIL"},{"prm":tikuser}]}));
$("#modalInput").find("#DlgButonKapat").trigger("click");
});
}
else if(itemKey=="premle"){
$("#modalInputSureli").addClass("show");
$("#modalInputSureli").find("#modalbaslik").html(tikuser+" - Zamanl� Gold �ye yap");
$("#modalInputSureli").find("#DlgButonKapat, #DlgButonIptal").off("click");
dpicker($("#modalInputSureli").find("#DlgInputSureTarih"));
timepicker($("#modalInputSureli").find("#DlgInputSureSaat"));
$("#modalInputSureli").find("#DlgInputSureStr").val("");
$("#modalInputSureli").find("#DlgInputDiv").html("Notunuz:");
var dty = (new Date().getTime()/1E3);
$("#modalInputSureli").find("#DlgInputSureTarih").val(btarihcevir(dty));
$("#modalInputSureli").find("#DlgInputSureSaat").val(bsaatcevir(dty+3600));
$("#modalInputSureli").find("#DlgButonKapat, #DlgButonIptal").on("click",function(){$("#modalInputSureli").removeClass("show")});
$("#modalInputSureli").find("#DlgButonTamam").off("click");
$("#modalInputSureli").find("#DlgButonTamam").on("click",function(){
var S = $("#modalInputSureli").find("#DlgInputSureStr").val();
var D = $("#modalInputSureli").find("#DlgInputSureTarih").val();
D1 = D.split(".");
D = D1[2]+"-"+D1[1]+"-"+D1[0]; 
var T = $("#modalInputSureli").find("#DlgInputSureSaat").val();
var DT = D+" "+T;
var st = (new Date(DT).getTime()/1E3);
if(S=="")
{
dialoguyari("L�tfen Not belirtiniz","Hata",function(){$("#modalInputSureli").find("#DlgInputSureStr").focus()});
return;
}
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"EKLE"},{"prm":tikuser},{"prm":S},{"prm":"1"},{"prm":"0"},{"prm":"0"},{"prm":st},{"prm":"1"},{"prm":"0"},{"prm":"0"},{"prm":"0"},{"prm":"0"},{"prm":"0"}]}));
$("#modalInputSureli").removeClass("show");
});
}
else if(itemKey=="premles"){
dialoginput(tikuser+" - S�resiz Gold �ye yap","Notunuz",function(S){
if(S=="")
{
dialoguyari("L�tfen Not belirtiniz","Hata",function(){$("#modalInput").find("#DlgInputStr").focus()});
return;
}
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"EKLE"},{"prm":tikuser},{"prm":S},{"prm":"1"},{"prm":"0"},{"prm":"0"},{"prm":"0"},{"prm":"1"},{"prm":"0"},{"prm":"0"},{"prm":"0"},{"prm":"0"},{"prm":"0"}]}));	
$("#modalInput").find("#DlgButonKapat").trigger("click");
});	
}
else if(itemKey=="premkaldir")
{
dialogonay(tikuser+" kullan�c�s�n�n Gold �yeli�i al�ns�n m�?","Onay",function(){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"SIL"},{"prm":tikuser}]}));
});
}
else if(itemKey=="banla"){
banp(tikuser);
}
else if(itemKey=="banlas"){
banps(tikuser);
}
else if(itemKey=="ipbak"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"IPGOSTER"},{"prm":tikuser}]}));
}
else if(itemKey=="ipbul"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"AYNIIPGOSTER"},{"prm":tikuser},{"prm":"0"}]}));
}
else if(itemKey=="ipbulv"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"AYNIIPGOSTER"},{"prm":tikuser},{"prm":"1"}]}));
}
else if(itemKey=="tarayici"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"TARAYICIBILGIGOSTER"},{"prm":tikuser}]}));
}
else if(itemKey=="girisz"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"GIRISZAMANI"},{"prm":tikuser}]}));
}
else if(itemKey=="islemsiz"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ISLEMYAPMAMASURESI"},{"prm":tikuser}]}));
}
return true;
 },
events: {
show : function(options){
$("div.SalonNickListeTekil").removeClass("SeciliNick");
this.addClass("SeciliNick");
}
}	   
});
$.contextMenu({
selector: '#SalonYaziTahtasi',
className: 'iw-contextMenu iw-created iw-cm-menu iw-curMenu OrtaFont',
autoHide: false,
trigger: 'right',
reposition: false,
items: {},
build:function(optf){
var aa = mydata.lobidata.yetkib;
var ab = mydata.lobidata.yetkib2;	
var pdiv = $(optf).parent().attr("id");	
if(pdiv=="DavetNickler"){return false;}    
this.items= {};
if((aa & 256) !==0)
{
this.items.gmsg = {"name":"Genel Mesaj"};
this.items.gmsgg = {"name":"Genel Mesaj (Nick Gizle)"};
}
if((aa & 512) !==0) this.items.sackapa = {"name":"Sohbet A�/Kapat"};
if((aa & 1024) !==0) this.items.ltemizle = {"name":"Lobiyi Temizle"};
this.items.hmesag = {"name":"Haz�r Mesajlar"};
},
callback: function(itemKey, opt){ 
if(itemKey == "gmsg")
{
dialoginput("Genel Mesaj G�nder","Mesaj�n�z",function(s){
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"YETKI"},{"prm":"GENELMESAJ"},{"prm":s},{"prm":"0"}]}));
$("#modalInput").find("#DlgButonKapat").trigger("click");
})
}
else if(itemKey == "gmsgg")
{
dialoginput("Genel Mesaj G�nder","Mesaj�n�z",function(s){
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"YETKI"},{"prm":"GENELMESAJ"},{"prm":s},{"prm":"1"}]}));
$("#modalInput").find("#DlgButonKapat").trigger("click");
})
}
else if(itemKey == "sackapa")
{
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"YETKI"},{"prm":"GENELACKAPAT"},{"prm":"1"}]}));
}
else if(itemKey == "ltemizle")
{
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"YETKI"},{"prm":"GENELTEMIZLE"},{"prm":"1"}]}));
}
else if(itemKey == "hmesag")
{
$("#modalHazirMsgSalon").addClass("show");
$("#modalHazirMsgSalon").find(".btn-close, #DlgButonIptal").off("click");
$("#modalHazirMsgSalon").find(".btn-close, #DlgButonIptal").on("click",function(){$("#modalHazirMsgSalon").removeClass("show");});
$("#modalHazirMsgSalon").find("#modalbaslik").html("Lobi - Haz�r Mesajlar");
$("#modalHazirMsgSalon").find("#SlctHgMsg").empty();
var lbm = window.AyarHazirMsjLobiListe;
for(ia=0;ia<lbm.length;ia++)
{
opH = "<option value='"+ia+"'>"+lbm[ia]+"</option>"; 
$("#modalHazirMsgSalon").find("#SlctHgMsg").append(opH);	
}
$("#modalHazirMsgSalon").find("#DlgButonTamam").off("click");
$("#modalHazirMsgSalon").find("#DlgButonTamam").on("click",function(){
var smj = $("#modalHazirMsgSalon").find("#SlctHgMsg").val();
if(smj == null){
dialoguyari("G�nderilecek mesaj se�in","Hata",null);
return;
}
var msj = lbm[smj];
if("undefined" != typeof msj && null != msj) ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"LMESAJ"},{"prm":msj}]}));
$("#modalHazirMsgSalon").removeClass("show");	
});
}
return true;
},
events: {
show : function(options){
}
}	   
});
window.onbeforeunload = function(e){
if("undefined" !== typeof mydata.bagli && mydata.bagli && !$("#extramodal").hasClass("show") && mydata.clk == 0)return false;
mydata.clk = 0;
};
$(document).on("contextmenu",function(e){return false;});
for (let i = 1; i <= 52; i++) {
Ktaslar.push(i);
}
for (let i = 1; i <= 52; i++) {
Ktaslar.push(i);
}
Ktaslar.push("sahte");
Ktaslar.push("sahte");
var Fvs = null;
$(document).on('mouseenter' ,'[tooltip]',function(e){
var tMen = $(this);
Fvs = setTimeout(function(){
var OyunT = $("#Mtr675");
OyunT.removeClass("Gizli");
var Ttitle = tMen.attr("tooltip");
OyunT.html(Ttitle);
var MenX = tMen.width();
var MenY = tMen.height();
var MenO = tMen.offset();
var winyuksek = $("body").height();
var wingenis = $("body").width();
var clientX =MenO.left;
var clientY =MenO.top;
clientX = (clientX-(OyunT.width()/2));
clientY = clientY+(MenY);
if(clientX<0){clientX=0;}
if((clientX+OyunT.width())>wingenis){clientX=(wingenis-(OyunT.width()*1.2));}
if((clientY+OyunT.height())>winyuksek){clientY=(MenO.top-(OyunT.height()*1.6));}
$("#Mtr675").css({"top":Math.ceil(clientY)+"px","left":Math.ceil(clientX)+"px"});
},200);
return false;
}).on('mouseleave mousedown' ,'[tooltip]',function(event){
if("undefined" !== typeof Fvs && Fvs !== null) {clearTimeout(Fvs);Fvs=null;}
$("#Mtr675").addClass("Gizli");
return false;
});
var touchmoveTimer = null;

document.addEventListener("touchmove", function(e) {
    var target = e.target;
    if (target.closest && target.closest("#OkeyTasAlaniAl, .OkeyTaslar, #OkeyTasAlaniCek, .OkeyTasBoyutu")) {
        if (touchtime !== 0) {
            touchtime = 0;
        }
    }
}, { passive: true });

$("#AnaButonSalonlar").on("click",function(e)
{
if(mydata.gitip == 1)
{
dialoguyari("Misafirken oda de�i�tiremezsiniz, L�tfen kay�t olunuz.","Hata",null);
return;	
}
dialogonay("Oyundan ba�lant�n�z kesilip salon listesi gelecek, i�leme devam etmek istedi�inize emin misiniz?","Onay",function(){
mydata.bagli = false;
ws.close();
$("#PencereAna").addClass("Gizli");
odalistesi(true);	
});
});
$("#oyunhakkinda").on("click",function(e)
{
$("body").trigger("click");	
adiv = $("#hakkindamodal");	
adiv.addClass("show");
adiv.find("#DlgButonKapat, #DlgButonTamam").off("click");
adiv.find("#DlgButonKapat, #DlgButonTamam").on("click",function(){adiv.removeClass("show");});
var htm = '<table border="0" style="text-align: center; table-layout: fixed; width: 100%; height: 100%;"><tbody><tr><td><span>Lisans: <b>';
htm+= mydata.lobidata.lic+'</b><br><br>Oyun Scriptimiz,<br> Bootstrap ve Jquery k�t�phanesi kullan�larak yaz�lm��t�r.<br>Server Side oyun motoru yaz�l�m�nda Node wss io kullan�lm��t�r.<br>Telif & Yay�n Haklar� Resmi Olarak Metaren Bili�im\'e aittir.�<br><hr><br><b>Website : </b><a href="https://www.mtroyun.com" target="_blank">MtrOyun.com</a><br><br><b>�leti�im : <a href="mailto:info@metaren.com" target="_blank">info@metaren.com</a> <br><hr><br></b></span></td></tr><tr><td></td></tr></tbody></table>';
adiv.find("#modalbaslik").html("Oyun Hakk�nda");
adiv.find("#description").html(htm);
});
// V48: mevcut menu, input dialog ve admin paneli kullanilir.
if(!$('#nickdegistalebi').length){
 $('<button type="button" class="dropdown-item" id="nickdegistalebi">').append($('<i class="bi bi-person-badge">')).append(document.createTextNode(' Nick De�i�im Talebi')).insertAfter('#avatarayarlari');
}
$('#nickdegistalebi').off('click.nickTalep').on('click.nickTalep',function(){
 $('body').trigger('click');
 if(Number(mydata.gitip)===1||Number(mydata.gitip)===2){dialoguyari('Bu i�lem i�in onayl� �ye olmal�s�n�z.','Bilgi',null);return;}
 dialoginput('Nick De�i�im Talebi','Yeni nickiniz (3-24 karakter):',function(v){
  v=String(v||'').trim();if(v.length<3||v.length>24){dialoguyari('Nick 3-24 karakter olmal�d�r.','Uyar�',null);return;}
  if(!nickTalepGonder('TALEP',v))return;$('#modalInput').removeClass('show');
 });
});
$("#avatarayarlari").on("click",function(e)
{
$("body").trigger("click");
if(mydata.gitip == 1)
{
dialoguyari("Misafirken ayarlar�n�z� g�ncelleyemezsiniz, L�tfen kay�t olunuz.","Hata",null);
return;	
}
if(mydata.gitip == 2)
{
dialoguyari("�yeli�iniz onaylanmam��, ayarlar�n�z� g�ncelleyemezsiniz.","Hata",null);
return;	
}
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"USER"},{"prm":"AVINIT"},{"prm":"0"}]}));	
return;

});
$("#profilayarlari").on("click",function(e)
{
$("body").trigger("click");
if(mydata.gitip == 1)
{
dialoguyari("Misafirken ayarlar�n�z� g�ncelleyemezsiniz, L�tfen kay�t olunuz.","Hata",null);
return;	
}
var adiv = $('#modalprofilsetting');
adiv.addClass("show");		
adiv.find("#DlgButonKapat,#DlgButonIptal").off("click");
adiv.find("#DlgButonKapat,#DlgButonIptal").on("click",function(){adiv.removeClass("show");});
var setti = mydata.lobidata;
adiv.find("#DlgInpMail").val(setti.mail);
adiv.find("#DlgInpUlke").val(setti.ulke);
adiv.find("#DlgInpCinsiyet").val(setti.cins);
adiv.find("#DlgButonTamam").on("click",function(){
email = adiv.find('#DlgInpMail').val();	
cins = adiv.find('#DlgInpCinsiyet').val();	
ulke = adiv.find('#DlgInpUlke').val();	
if(email =="" || !validateEmail(email))
{
dialoguyari("Ge�erli Bir mail adresi giriniz.","Hata",null);
return;		
}
if(cins =="0")
{
dialoguyari("Cinsiyet se�iniz.","Hata",null);
return;		
}
var ghm = {"proto": skomuter, "veri": [{"prm":"USER"},{"prm":"DEGISTIRPROFIL"}]};
ghm.veri.push({"prm":email});
ghm.veri.push({"prm":ulke});
ghm.veri.push({"prm":cins});
ws.send(jsy(ghm));
adiv.removeClass("show");
});
});
$("#planlietkinlik").on("click",function(e)
{
if (!modulAcik('ETK')) return;
$("body").trigger("click");
var ghm = {"proto": skomuter, "veri": [{"prm":"USER"},{"prm":"ETKINLIKLISTE"}]};
ws.send(jsy(ghm));

});
$("#etkinlikkurallari").on("click",function(e)
{
if (!modulAcik('ETK')) return;
$("body").trigger("click");
window.DialogGoster({
"baslik": "Etkinlik Kurallar�",
"icerik": "<iframe src='/yardim/yardim.etkinlik.kurallari.html?ver=" + Mtrv97 + "'></iframe>"
});	

});



$("#sifreayarlari").on("click",function(e)
{
$("body").trigger("click");
if(mydata.gitip == 1)
{
dialoguyari("Misafirken �ifrenizi g�ncelleyemezsiniz, L�tfen kay�t olunuz.","Hata",null);
return;	
}
var adiv = $('#modalpasswordsetting');
adiv.addClass("show");		
adiv.find("#DlgButonKapat,#DlgButonIptal").off("click");
adiv.find("#DlgButonKapat,#DlgButonIptal").on("click",function(){adiv.removeClass("show");});
adiv.find("#DlgButonTamam").off("click");
adiv.find("#DlgButonTamam").on("click",function(){
var ghm = {"proto": skomuter, "veri": [{"prm":"USER"},{"prm":"DEGISTIRSIFRE"}]};
var sifre = adiv.find("#DlgInpYeniSifre").val();
var sifreT =	adiv.find("#DlgInpYeniSifreTkrr").val();
if(sifre == "")
{
dialoguyari("�ifre belirleyin.","Hata",null);	
return;	
}
if(sifre != sifreT)
{
dialoguyari("�ifreler ayn� de�il.","Hata",null);	
return;	
}
ghm.veri.push({"prm":sifre});
ws.send(jsy(ghm));
adiv.removeClass("show");	
});
});
$("#masagorselleri").on("click",function(e)
{
$("body").trigger("click");
if(mydata.gitip == 1)
{
dialoguyari("Misafirken ayarlar�n�z� g�ncelleyemezsiniz, L�tfen kay�t olunuz.","Hata",null);
return;	
}
var adiv = $('#modaliconmasa');
adiv.addClass("show");
adiv.find("#DlgButonKapat,#DlgButonIptal").off("click");
adiv.find("#DlgButonKapat,#DlgButonIptal").on("click",function(){adiv.removeClass("show");});
adiv.find("#DlgInpMasaGorsel").empty();
var mks =0;
adiv.find("#DlgInpMasaGorsel").append('<option value="-1">G�rsel Se�in</option>');
window.AyarMasaNumaraResimListe.forEach(function(item)
{
adiv.find("#DlgInpMasaGorsel").append('<option value="'+mks+'">'+item[0]+'</option>');	
mks++;	
});
adiv.find("#DlgButonTamam").off("click");
adiv.find("#DlgButonTamam").on("click",function(){
var masikon = adiv.find('#DlgInpMasaGorsel').val();	
adiv.find("#meaj").html("Bu G�rseli tan�mlaman�z i�in Yetkililerle G�r���n.");
});
});


$("#renkayarlari").on("click",function(e)
{
$("body").trigger("click");
if(mydata.gitip == 1)
{
dialoguyari("Misafirken ayarlar�n�z� g�ncelleyemezsiniz, L�tfen kay�t olunuz.","Hata",null);
return;	
}
var adiv = $('#modalcolorsetting');
adiv.addClass("show");		
adiv.find("#DlgButonKapat,#DlgButonIptal").off("click");
adiv.find("#DlgButonKapat,#DlgButonIptal").on("click",function(){adiv.removeClass("show");});
var setti = mydata.lobidata;
yrnk = setti.yrnk;
nrnk = setti.nrnk;
if(yrnk=="")yrnk ="0";
if(nrnk=="")nrnk ="0";
yrnk = strInt(yrnk);
nrnk = strInt(nrnk);
var orev = 0;
var arem =0;
if(strInt(mydata.lobidata.yetkis)>1)arem=500;
if(strInt(mydata.lobidata.yetkis)==1)arem=100;
if(strInt(mydata.lobidata.prem)>0)arem=100;
if((nrnk<101 && nrnk>0) || (yrnk<101 && yrnk>0))
{
adiv.find("#DlgInpNickRenk").html("<option value='"+mydata.lobidata.nrnk+"' class='NickRenk"+mydata.lobidata.nrnk+"' selected>�zel Renk Tan�ml�</option>");		
adiv.find("#DlgInpYaziRenk").html("<option value='"+mydata.lobidata.yrnk+"' class='YaziRenk"+mydata.lobidata.yrnk+"' selected>�zel Renk Tan�ml�</option>");		
orev = 1;
}	
if(nrnk>0)nrnk = nrnk - arem;
if(orev==0)adiv.find('#DlgInpNickRenk').val(strC(nrnk));
if(yrnk>0)yrnk = yrnk - arem;
if(orev==0)adiv.find('#DlgInpYaziRenk').val(strC(yrnk));	
Nrenkdegis()
Yrenkdegis();
adiv.find("#DlgButonTamam").off("click");
if(orev==1)
{
adiv.find("#DlgButonTamam").attr("disabled","disabled");
adiv.find(".FGenXIc").eq(2).prepend("<div style='color:red'>Size Sistemden �zel Renk Tan�mlanm��. <br> Bu Sebeple Renk Se�enekleri Aktif De�il.</div><hr>");
return;
}
if(strInt(mydata.lobidata.yetkis)<1 && strInt(mydata.lobidata.prem)<1 && orem==0)
{
adiv.find("#DlgButonTamam").attr("disabled","disabled");
adiv.find(".FGenXIc").eq(2).prepend("<div style='color:red'>Bu renkleri kullanabilmeniz i�in,<br> Yetkili yada Gold �ye olman�z gerekmektedir.</div><hr>");
return;
}
adiv.find("#DlgButonTamam").off("click");
adiv.find("#DlgButonTamam").on("click",function(){
yayar = adiv.find('#DlgInpYaziRenk').val();	
nayar = adiv.find('#DlgInpNickRenk').val();	
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"USER"},{"prm":"RENKDEGIS"},{"prm":nayar},{"prm":yayar}]}));
adiv.removeClass("show");
});
});
$("#oyunayarlari").on("click",function(e)
{
$("body").trigger("click");
if(mydata.gitip == 1)
{
dialoguyari("Misafirken ayarlar�n�z� g�ncelleyemezsiniz, L�tfen kay�t olunuz.","Hata",null);
return;	
}
var adiv = $('#modalgamesetting');
adiv.addClass("show");		
adiv.find("#DlgButonKapat,#DlgButonIptal").off("click");
adiv.find("#DlgButonKapat,#DlgButonIptal").on("click",function(){adiv.removeClass("show");});
var setti = mydata.lobidata;
console.log(setti);
adiv.find('#gameozelset').val(setti.ozel.toString());
adiv.find('#gamedavetset').val(setti.dvt.toString());
adiv.find('#gamesesset').val(setti.ses.toString());
adiv.find('#gamecifttikset').val(setti.cfttk.toString());
adiv.find('#gameradyoset').val(setti.rdycal.toString());
adiv.find('#gameyaziset').val(setti.yazibyk.toString());
adiv.find('#gamegifset').val(setti.lgif.toString());

$('#modalgamesetting').find("#DlgButonTamam").off("click");
$('#modalgamesetting').find("#DlgButonTamam").on("click",function(){
var ozel = adiv.find('#gameozelset').val();	
var dvt = adiv.find('#gamedavetset').val();	
var ses = adiv.find('#gamesesset').val();	
var cfttik = adiv.find('#gamecifttikset').val();	
var aradyo = adiv.find('#gameradyoset').val();	
var font = $('#gameyaziset').val();
var lgif = $('#gamegifset').val();
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"USER"},{"prm":"AYARDEGIS"},{"prm":ozel},{"prm":dvt},{"prm":ses},{"prm":cfttik},{"prm":aradyo},{"prm":font},{"prm":lgif}]}));
$('#modalgamesetting').removeClass("show");
});
});
$("#cikis").on("click",function(e)
{
$("body").trigger("click");	
dialogonay("Oyundan ��k�� yap�lacak emin misiniz?","Onay",function(){
mydata.bagli = false;	
window.top.location.href="/?Sayfa=Cikis";	
});
});	
$(document).on('click',"#SalonFiltreSfrButonDiv",function(event){
$('#SalonFiltreInp').val("");
$('#PencereAna #SalonSagAna #SalonNickler > .SalonNickListeTekil').removeClass("Gizli");
 });
$(document).on('keyup',"#PencereAna #SalonFiltreInp",function(e){
if($('#PencereAna #SalonFiltreInp').val()=="")
{
$('#PencereAna #SalonSagAna #SalonNickler > .SalonNickListeTekil').removeClass("Gizli");
return;
}
$('#PencereAna #SalonSagAna #SalonNickler > .SalonNickListeTekil').addClass("Gizli");
divak = $('#PencereAna #SalonSagAna #SalonNickler > .SalonNickListeTekil').find("#SalonNickListeNickDiv").filter(function(s){ return $(this).text().toUpperCase().indexOf($('#PencereAna #SalonFiltreInp').val().toUpperCase())>-1;}).closest(".SalonNickListeTekil").removeClass("Gizli");
});
$(document).on('keyup',"#PencereAna #SalonMasaFiltreInp",function(e){
if($('#PencereAna #SalonMasaFiltreInp').val()=="")
{
$('#PencereAna #SalonMasalar > .Mtr62Tekil').removeClass("Gizli");	
return;
}
$('#PencereAna #SalonMasalar > .Mtr62Tekil').addClass("Gizli");
var divak = $('div.Mtr62Tekil').find("#Mtr62BilgiMasaNoStr").filter(function(s){ return $(this).text().indexOf($('#PencereAna #SalonMasaFiltreInp').val())>-1;})
.closest(".Mtr62Tekil").removeClass("Gizli");
});

var LAU = 2;
$(document).on('click',"#SalonYukariButonDiv",function(event){
LAU--;
if(LAU<0)LAU=0;
var Lbh = 100;
var Lbm =0;
if(LAU==1){Lbh=80;Lbm=20}
if(LAU==2){Lbh=60;Lbm=40}
if(LAU==3){Lbh=40;Lbm=60}
if(LAU==4){Lbh=20;Lbm=80}
if(LAU==5){Lbh=0;Lbm=100;}
$("#SalonMesajContainer").css({'height': Lbh+'%'});
$("#SalonMasaContainer").css({'height': Lbm+'%'});
});
$(document).on('click',"#SalonAsagiButonDiv",function(event){
LAU++;
if(LAU>5)LAU=5;
var Lbh = 100;
var Lbm =0;
if(LAU==1){Lbh=80;Lbm=20}
if(LAU==2){Lbh=60;Lbm=40}
if(LAU==3){Lbh=40;Lbm=60}
if(LAU==4){Lbh=20;Lbm=80}
if(LAU==5){Lbh=0;Lbm=100}
$("#SalonMesajContainer").css({'height': Lbh+'%'});
$("#SalonMasaContainer").css({'height': Lbm+'%'});
});
$("#SalonNicklerSagButonDiv").removeClass("Gizli");
$(document).on("click","#SalonNicklerSagButonDiv",function(){
$(this).addClass("Gizli");
$(mydata.pencere["lobi0"]).addClass("NLDaralt");
$("#SalonNicklerSolButonDiv").removeClass("Gizli");	
dizayn();
});
$(document).on("click","#SalonNicklerSolButonDiv",function(){
$(this).addClass("Gizli");
$(mydata.pencere["lobi0"]).removeClass("NLDaralt");
$("#SalonNicklerSagButonDiv").removeClass("Gizli");	
dizayn();
});
$(document).on("click","#SalonOdaTopic",function(){
dialoguyari($(this).html(),"Oda Ba�l���",null);
});
$(document).on("click","#AnaTabButonEksi",function(){
var Swh = $(window).width();
$("#AnaTablarScroll").animate( { scrollLeft: '-='+(Swh/2) }, 500);
});
$(document).on("click","#AnaTabButonArti",function(){
var Swh = $(window).width();
$("#AnaTablarScroll").animate( { scrollLeft: '+='+(Swh/2) }, 500);
});
$(document).on("click",".AnaUstPanelHG",function(e) {
 e.stopPropagation();
if($("#AnaUstDurumDlgAlt").hasClass("Gizli"))
{
$("#AnaNickMDiv").text($("#AnaNickDiv").text());
$("#AnaPingMDiv").text($("#AnaPingDiv").text());
$("#AnaAvatarDivAsagiOk").addClass("Gizli");  
$("#AnaUstDurumDlgAlt").removeClass("Gizli");  
$("#AnaAvatarDiv").addClass("PanelAktifButon");
$(this).closest(".drop").addClass("dropup");
$("#AnaUstDurumDlgAlt").css({"top":$("#AnaUstPanel").offset().top+$("#AnaUstPanel").height()+"px"});
}
else
{
$("#AnaAvatarDivAsagiOk").removeClass("Gizli");      
$("#AnaUstDurumDlgAlt").addClass("Gizli"); 
$("#AnaAvatarDiv").removeClass("PanelAktifButon");  
$(this).closest(".drop").removeClass("dropup");
}
});
$("#AnaUstDurumGosterBtn").on("click",function()
{
ws.send(jsy({ "proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"DURUMAL"},{"prm":"0"}]}));
});
$("#AnaUstCevrimiciBtn").on("click",function()
{
ws.send(jsy({ "proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"DURUM"},{"prm":0},{"prm":""}]}));
});
$("#AnaUstMesgulBtn").on("click",function()
{
$("#modalOnlineDurumDegis").addClass("show");
$("#modalOnlineDurumDegis").find("#DlgButonKapat,#DlgButonIptal").off("click");
$("#modalOnlineDurumDegis").find("#DlgButonKapat,#DlgButonIptal").on("click",function(){$("#modalOnlineDurumDegis").removeClass("show");});
$("#modalOnlineDurumDegis").find("#DlgButonTamam").off("click");
$("#modalOnlineDurumDegis").find("#DlgButonTamam").on("click",function(){
var drmsp = $("#modalOnlineDurumDegis").find("#SlctDrmMsg").val();
$("#modalOnlineDurumDegis").removeClass("show");
ws.send(jsy({ "proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"DURUM"},{"prm":1},{"prm":drmsp}]}));
});
$("#modalOnlineDurumDegis").find("#modalbaslik").html("Me�guliyet Durum Se�imi");
$("#modalOnlineDurumDegis").find("#description1").html("Me�gul Nedeniniz :");
var nhtml = '<select class="FGenY OrtaFont" id="SlctDrmMsg" size="15" style="height: auto !important; border: 1px solid;">';
for(idmd = 0; idmd<window.AyarOnlineDurumMesgulMsjListe.length;idmd++)
{
nhtml+= '<option value="'+idmd+'" style="text-align: left;">'+window.AyarOnlineDurumMesgulMsjListe[idmd]+'</option>';
}
$("#modalOnlineDurumDegis").find("#description2").html(nhtml);
$("#modalOnlineDurumDegis").find("#SlctDrmMsg").val(0);
return;    
});
$("#AnaUstUzaktaBtn").on("click",function()
{
$("#modalOnlineDurumDegis").addClass("show");
$("#modalOnlineDurumDegis").find("#DlgButonKapat,#DlgButonIptal").off("click");
$("#modalOnlineDurumDegis").find("#DlgButonKapat,#DlgButonIptal").on("click",function(){$("#modalOnlineDurumDegis").removeClass("show");});
$("#modalOnlineDurumDegis").find("#DlgButonTamam").off("click");
$("#modalOnlineDurumDegis").find("#DlgButonTamam").on("click",function(){
var drmsp = $("#modalOnlineDurumDegis").find("#SlctDrmMsg").val();
$("#modalOnlineDurumDegis").removeClass("show");
ws.send(jsy({ "proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"DURUM"},{"prm":2},{"prm":drmsp}]}));
});
$("#modalOnlineDurumDegis").find("#modalbaslik").html("Uzakta Durum Se�imi");
$("#modalOnlineDurumDegis").find("#description1").html("Uzakta Olu� Nedeniniz :");
var nhtml = '<select class="FGenY OrtaFont" id="SlctDrmMsg" size="15" style="height: auto !important; border: 1px solid;">';
for(idmd = 0; idmd<window.AyarOnlineDurumUzaktaMsjListe.length;idmd++)
{
nhtml+= '<option value="'+idmd+'" style="text-align: left;">'+window.AyarOnlineDurumUzaktaMsjListe[idmd]+'</option>';
}
$("#modalOnlineDurumDegis").find("#description2").html(nhtml);
$("#modalOnlineDurumDegis").find("#SlctDrmMsg").val(0);
return;    
});
$(document).on('click','#NickTabButonDiv',function(event){
var aTc = this;    
aTc.Ttext = $("#SalonYaziInp").val(); 
if(aTc.Ttext == " " || aTc.Ttext == "")return;
if (aTc.Ttext[aTc.Ttext.length-1]!=" ")
{
var Ttext1 = aTc.Ttext.split(" ");
var Ttext2 = Ttext1[Ttext1.length-1];   
var Ttext3 = Ttext2.split("@");
var Ttext3 = Ttext3[Ttext3.length-1];   
aTc.atext = Ttext3;
aTc.usrm = mydata.users;
for(i=0;i<aTc.usrm.length;i++)
{
aTc.usrn =  aTc.usrm[i].kull;
if(aTc.usrn.toLowerCase().indexOf(aTc.atext.toLowerCase())==0)
{
$("#SalonYaziInp").val(( $("#SalonYaziInp").val()+"?").replace(Ttext2+"?","@"+aTc.usrn+" "));    
break;   
}
}
}
else
{
var bs = 0;
var bt =0;
for(i=0;i<aTc.usrm.length;i++)
{
var usrn =  aTc.usrm[i].kull;    
if(usrn.toLowerCase().indexOf(aTc.atext.toLowerCase())==0 && bs==1)
{
$("#SalonYaziInp").val(( $("#SalonYaziInp").val()+"?").replace("@"+ aTc.usrn+" ?","@"+usrn+" "));  
aTc.usrn = usrn;
bt=1;
break;   
}
if(usrn == aTc.usrn)bs=1;
}
if(bt==0)
{
bs=1;    
 for(i=0;i<aTc.usrm.length;i++)
{
var usrn =  aTc.usrm[i].kull;    
if(usrn.toLowerCase().indexOf(aTc.atext.toLowerCase())==0 && bs==1)
{
$("#SalonYaziInp").val(( $("#SalonYaziInp").val()+"?").replace("@"+ aTc.usrn+" ?","@"+usrn+" "));  
aTc.usrn = usrn;
bt=1;
break;   
}
}   
}
}
 $("#SalonYaziInp").focus();
});
$("#Amenu").on("click",function(e)
{
 e.stopPropagation();
if($("#dropdownnotifyButton").hasClass("Gizli"))
{
$("#dropdownnotifyButton").removeClass("Gizli");
$("#dropdownnotifyButton").css({"top":$("#AnaUstPanel").offset().top+$("#AnaUstPanel").height()+"px","left":$("#Amenu").offset().left+($("#Amenu").width()/2) - ($("#dropdownnotifyButton").width()/2)+"px"});    
$(this).closest(".drop").addClass("dropup");
$(this).addClass("PanelAktifButon");
}
else
{
$("#dropdownnotifyButton").addClass("Gizli");    
$(this).removeClass("PanelAktifButon");
$(this).closest(".drop").removeClass("dropup");
}
});
$("#AnaButonBildirimler").on("click",function(e)
{
 e.stopPropagation();	
if($("#AnaUstBildirimDlgAlt").hasClass("Gizli"))
{
$("#AnaUstBildirimDlgAlt").removeClass("Gizli");
$("#AnaUstBildirimDlgAlt").css({"top":$("#AnaUstPanel").offset().top+$("#AnaUstPanel").height()+"px","left":$("#AnaButonBildirimler").offset().left+($("#AnaButonBildirimler").width()/2)- ($("#AnaUstBildirimDlgAlt").width()/2)+"px"});    
$(this).find("#AnaButonBildirimlerYV").hide();
$(this).addClass("PanelAktifButon");
}
else
{
$("#AnaUstBildirimDlgAlt").addClass("Gizli");    
$(this).removeClass("PanelAktifButon");
}
});
$(document).on('click','.SalonBildirimSatiri',function(y){
y.stopPropagation();
var msj = $(this).attr("msj");
var kull = $(this).attr("kull");
var time = $(this).attr("time");
var blds = "Zaman : "+time+"<br>Seslenen : "+kull+"<br>Mesaj: "+msj; 
$("#alertmodal").addClass("show");
$("#alertmodal").find("#modalbaslik").html("Seslenme Bildirimi");
$("#alertmodal").find("#description").html(blds);
$("#alertmodal").find("#DlgButonTamam, #DlgButonKapat").off("click");
$("#alertmodal").find("#DlgButonTamam, #DlgButonKapat").on("click",function(){
$("#alertmodal").removeClass("show");    
});
return false;
});
$(document).on('click','#AnaUstBildirimDlgAlt #AnaUstBildirimDlgDivTmzl',function(y){
$("#AnaUstBildirimDlgAlt").find("#AnaUstBildirimDlgIcerik").html("");
$("#AnaUstBildirimDlgAlt").find("#AnaUstBildirimDlgDivDis").addClass("Gizli");
$("#AnaUstBildirimDlgAlt").find("#AnaUstBildirimDlgBos").removeClass("Gizli");
return false;
});
$(document).on('click','#AnaUstBildirimDlgAlt,#dropdownnotifyButton',function(y){
y.stopPropagation();
return false;
});
$('#AnaButonGenislet').on("click",function(event){
	if (!document.fullscreenElement &&  !document.mozFullScreenElement && !document.webkitFullscreenElement && !document.msFullscreenElement ) {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
    } else if (document.documentElement.msRequestFullscreen) {
      document.documentElement.msRequestFullscreen();
    } else if (document.documentElement.mozRequestFullScreen) {
      document.documentElement.mozRequestFullScreen();
    } else if (document.documentElement.webkitRequestFullscreen) {
      document.documentElement.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
    }
 $('#AnaButonGenislet').find('div').attr('style','width: 100%; height: 100%; background-image: url("' + baseUrlA+ 'res/oyun/lobi_icon_ekrandaralt.png?ver='+Mtrv97+'"); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;'); 
$("#AnaButonGenislet").attr("tooltip","Tam Ekrandan ��k"); 
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen();
    } else if (document.mozCancelFullScreen) {
      document.mozCancelFullScreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  $('#AnaButonGenislet').find('div').attr('style','width: 100%; height: 100%; background-image: url("' + baseUrlA+ 'res/oyun/lobi_icon_ekrangenislet.png?ver='+Mtrv97+'"); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;'); 
$("#AnaButonGenislet").attr("tooltip","Tam Ekran Yap");  
  }
  }); 
$(document).on("click",".Mtr172 .upimage",function(event)
{
var icerik = $(this).clone();
var user=$(this).closest(".Yazilar").find("#nickID").html();
var d = {"baslik":user+" - Mesaj Resmi","icerik":icerik};
window.DialogGoster(d,{"yazi":"Tamam","islev":function(){$("#extramodal").find("#DlgButonKapat").click();}})
});
$(document).on("click","#gifsendmodal #DlgButonKapat,#gifsendmodal #DlgButonIptal",function()
{
$("#gifsendmodal").removeClass("show");
});
$(document).on("click","#SalonYaziAlani #nickID",function()
{
var busr = $(this).html();
nickmenu(busr,"lobi")
});
$(document).on("click","#MasaYaziAlani #nickID",function()
{
var busr = $(this).html();
nickmenu(busr,"masa")
});
$(document).on("click","#ressec",function()
{
$("#gifsendmodal").find("#ResUploadF").click();	
});
$(document).on("click","#gifsendmodal #DlgButonTamam",function(){
if($("#ResUploadF").val()!="")
{
$("#upload_form #msf").val(mydata.kull);
$("#upload_form").submit();
}
});
$(document).on("change","#ResUploadF",function(event)
{
$("#resvalue").html($(this).val());	
});
$('#gifsendmodal').ajaxForm({
beforeSubmit : function(arr, $form, options){
				if($("#ResUploadF").val() !== ""){
					var filez = $("#ResUploadF")[0].files[0].size;
					filez = (filez / 1024 / 1024).toFixed(2);
				    if(filez>16) {$("#resvalue").html("<span style='color:red'><b>Maksimum 16Mb Kabul edilebilir.</b></span>"); return false;}
								
				}
				else {
					return false;
				}
			},
			beforeSend: function() {
			$("#ressec").attr("disabled","disabled");
$("#ressec").val("Gonderiliyor: %0");			
			},
			uploadProgress: function(event, position, total, percentComplete) {
				var percentVal = percentComplete;
				$("#ressec").val("Gonderiliyor: %"+percentVal);
			},
complete: function(xhr) 
{
if($("#ResUploadF").val()=="") {return false;}	
$("#ResUploadF").val("");
sonuc= xhr.responseText;	
if(sonuc.indexOf("Hata:")>-1)
{
$("#resvalue").html("<span style='color:red'><b>"+sonuc+"</b></span>");	
$("#ResUploadF").val("");
$("#ressec").removeAttr("disabled");
$("#ressec").val("Resim Se�");	
return false;
}
if(sonuc.indexOf("script")>-1 || sonuc.indexOf("php")>-1 || sonuc.length>100){
$("#resvalue").html("<span style='color:red'><b>Resim g�nderilirken hata olu�tu</b></span>");	
$("#ResUploadF").val("");
$("#ressec").removeAttr("disabled");
$("#ressec").val("Resim Se�");	
return false;
}	

$("#ResUploadF").val("");
$("#resvalue").html("");	
$("#ressec").removeAttr("disabled");
$("#ressec").val("Resim Se�");	
$("#gifsendmodal").removeClass("show");
var hedef = $("#gifsendmodal").find("#hedef").val();
var target = $("#gifsendmodal").find("#target").val();
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"USER"},{"prm":"RGONDER"},{"prm":hedef},{"prm":target},{"prm":sonuc}]}));    
},
error: function(err)
{
$("#resvalue").html("<span style='color:red'><b>Hata: Resim Y�kleniken bir hata olu�tu.</b></span>");	
$("#ResUploadF").val("");
$("#ressec").removeAttr("disabled");
$("#ressec").val("Resim Se�");	
return false;
}	
});
$("#AnaUstPanelExtButon").on("click",function()
{
if($(this).hasClass("PanelAktifButon"))
{
$(this).removeClass("PanelAktifButon");
if($("#AnaUstPanelExt").hasClass("AnaUstPanelExtPos")) $("#AnaUstPanelExt").addClass("Gizli")
}
else	
{
$(this).addClass("PanelAktifButon");	
$(".AnaUstPanelExtPos").css("top", $("#AnaUstPanel").height()+"px");
if($("#AnaUstPanelExt").hasClass("AnaUstPanelExtPos")) $("#AnaUstPanelExt").removeClass("Gizli")
}	
});
$(document).on("click","#IsmarlaMenu",function(event)
{
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"USER"},{"prm":"ISMARLABILGI"},{"prm":"0"}]}));
$("div#IsmarlaNesneDiv").addClass("Gizli");
});
$(document).trigger("EvtBaslaAna");
/*
setTimeout(function(){
dizayn();
},1000);
*/
$(document).on("click",".passeye",function(event)
{
var bfdiv = $(this).closest("form");
bfdiv.find(".passeye").hide();
bfdiv.find(".passeyes").show();
bfdiv.find("[type=password]").attr("type","ptext");
});
$(document).on("click",".passeyes",function(event)
{
var bfdiv = $(this).closest("form");
bfdiv.find(".passeyes").hide();
bfdiv.find(".passeye").show();
bfdiv.find("[type=ptext]").attr("type","password");
});
$(document).on("click","#RadioPlayer #baslat",function(event)
{
window.RadyoCal();
});
$(document).on("click","#RadioPlayer #durdur",function(event)
{
window.RadyoDur();
});
$(document).on("change","#RadioPlayer #seskontrol",function(event)
{
window.RadyoSesAyarla($(this).val());
});
$(document).on("click", "#IstekYap", function(event) {
  var timestamp = Date.now();
   window.DialogGoster({
        "baslik": "�stek Yap",
        "icerik": "<iframe src='/istekgonder.php?kull=" + decodeURI(mydata.kull) + "&v=" + timestamp + "'></iframe>"
    });
});
$(document).on("click","#SalonListeArkadasButonDis",function(e)
{
$("#PencereAna").find("#SalonFiltreAlani").addClass("Gizli");
$("#SalonListeButonAlani .btn" ).removeClass("aktif");
$(this).addClass("aktif");		
dizayn();	
$("#PencereAna #SalonSagAna #SalonNickler").addClass("Myfrend");	
});
$(document).on("click","#SalonListeRumuzlarButonDis",function(e)
{
$("#SalonListeButonAlani .btn" ).removeClass("aktif");
$(this).addClass("aktif");	
$("#PencereAna").find("#SalonFiltreAlani").addClass("Gizli");	
dizayn();	
$("#PencereAna #SalonSagAna #SalonNickler").removeClass("Myfrend");	
});
$(document).on("click","#IstekPanel",function(e)
{
window.open("/dj_panel/?token="+mydata.lobidata.dhash+"&user="+decodeURI(mydata.kull)+"&uid="+mydata.lobidata.uid,"djpanel");	
});
$(document).on("click",".avataronay",function(e)
{
avonayac();
});
$(document).on("submit","form",function(){return false});
$(document).on("keydown","form, input",function(e){
if (e.keyCode === 9)return false;
});
$(document).on("click",".giris_log",function(e)
{
logac("log_gircik",0);
});
$(document).on("click",".komut_log",function(e)
{
logac("log_komut",0);
});
$(document).on("click",".spam_log",function(e)
{
logac("log_spam",0);
});
$(document).on("click",".masa_log",function(e)
{
logac("log_masa",0);
});
$(document).on("click",".ozel_log",function(e)
{
logac("log_ozel",0);
});
$(document).on("click",".sunucuH",function(e)
{
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"REHASHDB"},{"prm":"oyun"}]}));
});
$(document).on("click",".oyun_log",function(e)
{
logac("log_oyun",0);
});
$(document).on("click",".RenkSikayetSatiri .butonText",function(event)
{
var Masid = $(this).attr("id");
Masid = Masid.split("sikayet")[1];
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"IZLE"},{"prm":Masid},{"prm":"3"}]};
ws.send(jsy(gdata));   
});
var bLi = location.href;
var UserName,UserHash,Tip,Mod;
var gal =getParameterByName("Nick");
"undefined" === typeof gal || null == gal ? UserName = "" : UserName = gal ;
var gal =getParameterByName("Hash");
"undefined" === typeof gal || null == gal ? UserHash = "" : UserHash = gal;
var gal =getParameterByName("OyunTipi");
"undefined" === typeof gal || null == gal ? Tip = "1" : Tip = gal;
var gal =getParameterByName("SiteModu");
"undefined" === typeof gal || null == gal ? Mod = "1" : Mod = gal;
if(UserName != "")
{
mydata.kull = UserName;
mydata.hash =  UserHash;	
if(Tip != "")
{
if(Tip=="3"){
$("#PencereFacebookNick").removeClass("Gizli");
$("#PencereFacebookNick").find("#KullFaceNickKaydetButon").off("click");
$("#PencereFacebookNick").find("#KullFaceNickKaydetButon").on("click",function(){
var gnick = 	$("#PencereFacebookNick").find("#KullNickKaydetStr").val().trim();
if(gnick == "")
{
dialoguyari("Nick Belirleyin","Hata",function(){$("#PencereFacebookNick").find("#KullNickKaydetStr").focus();}) ; 
return false;    
}	
data = "Komut=FACENICK&userid="+mydata.kull+"&userhash="+mydata.hash+"&usernick="+gnick;
veriall(data,faceff) 
});
return;
}
}
if(Port !="")
{
mydata.odaport = Port;	
anagiris();		
}
else
{
odalistesi();
}
  } else {
girisyukle();
}
document.querySelectorAll('.masa-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
        document.querySelectorAll('.masa-tab').forEach(function (btn) {
            btn.classList.remove('active');
        });
        this.classList.add('active');
        document.querySelectorAll('#yenimasamodal .tab-content').forEach(function (content) {
            content.classList.remove('active');
        });
		var hedef = document.getElementById(this.dataset.tab);
        if (hedef) {
            hedef.classList.add('active');
        }
    });
});
}
var resizeTimer;
$(window).resize(function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
        dizayn();
    }, 100); 
});
function girisyukle()
{
//sid = getCookie("sid");	
if(sid == '') veriall("Komut=KODAL",koddegis); 
var bdiv = $("#Mtr6587");    
bdiv.removeClass("Gizli");
bdiv.find("#KullGirisSifreX").off("focus");
bdiv.find("form").off("keydown");
bdiv.find("form").on("keydown",function(e)
{
if (e.key === 'Enter' || e.keyCode === 13)
{
e.preventDefault();
bdiv.find("#KullGirisButonGirisYap").trigger("click");	
return false;	
}  
});
bdiv.find("#KullGirisButonDegis").off("click");
bdiv.find("#KullGirisButonDegis").on("click",function(){
veriall("Komut=KODDEGIS",koddegis)    
});    
bdiv.find("#KullGirisButonGirisYap").off("click");
bdiv.find("#KullGirisButonGirisYap").on("click",function(){
bdiv.find("#icerik").html("&nbsp;");
var gkull = bdiv.find("#KullGirisStr").val();
var gpass = bdiv.find("#KullGirisSifre").val();
var ggvn = bdiv.find("#KullGirisKod").val();
if(gkull==="")
{
bdiv.find("#icerik").html("Nick Girmemi�siniz");	
bdiv.find("#KullGirisStr").focus();
return false;    
}
if(gpass==="")
{
bdiv.find("#icerik").html("�ifre Girmemi�siniz");	
bdiv.find("#KullGirisSifreX").focus();
return false;    
}
if(ggvn==="")
{
bdiv.find("#icerik").html("G�venlik Kodu Girmemi�siniz");	
bdiv.find("#KullGirisKod").focus();	
return false;    
}
$("#gecismodal").find("#icerik").html("Giri� yap�l�yor...");
$("#gecismodal").find("#baslik").html("L�tfen Bekleyiniz...");
$("#gecismodal").addClass("show");
var data = "Komut=GIRIS&kull="+gkull+"&sifre="+gpass+"&gvn="+ggvn;
veriall(data,girisf) 
})
bdiv.find("#KullGirisButonKayitOl").off("click");
bdiv.find("#KullGirisButonKayitOl").on("click",function(){
kayityukle()
})
bdiv.find("#KullGirisButonMisafir").off("click");
bdiv.find("#KullGirisButonMisafir").on("click",function(){
misayukle()
})
bdiv.find("#KullGirisButonFacebook").off("click");
bdiv.find("#KullGirisButonFacebook").on("click",function(){
if(FacebookAppId=="0" || FacebookAppId=="")
{
dialoguyari("Facebook ile Giri� kapal� durumdad�r. L�tfen normal giri� deneyiniz.","Tamam",null);
return;	
}	
faceyukle();
})
bdiv.find("#KullGirisButonSifreUnut").off("click");
bdiv.find("#KullGirisButonSifreUnut").on("click",function(){
sifreuyukle()
})
}
function sifreuyukle()
{
$("#Mtr6587").addClass("Gizli");	
var bdiv = $("#PencereKullUnuttum");
bdiv.removeClass("Gizli");
bdiv.find("#KullUnutButonDon").off("click");
bdiv.find("#KullUnutButonDon").on("click",function(){
girisyukle()
})
bdiv.find("#KullUnutButonDegis").off("click");
bdiv.find("#KullUnutButonDegis").on("click",function(){veriall("Komut=KODDEGIS",koddegis)})
bdiv.find("#KullUnutButonGonder").off("click");
bdiv.find("#KullUnutButonGonder").on("click",function(){
var ggvn = bdiv.find("#KullUnutKod").val();
var gnick =	bdiv.find("#KullUnutStr").val();
var gmail =	bdiv.find("#KullUnutMail").val();
if(gnick==="")
{
dialoguyari("Nick Girmemi�siniz","Hata",function(){bdiv.find("KullUnutStr").focus();}) ; 
return false;    
}
if(gmail==="")
{
dialoguyari("Mail Girmemi�siniz","Hata",function(){bdiv.find("KullUnutMail").focus();}) ; 
return false;    
}
if(ggvn==="")
{
dialoguyari("G�venlik Kodu Girmemi�siniz","Hata",function(){bdiv.find("#KullUnutKod").focus();}) ; 
return false;    
}
var data = "Komut=UNUTTUM&kull="+gnick+"&gvn="+ggvn+"&mail="+gmail;
veriall(data,sunutff) 
})
}
function faceyukle()
{
var bdiv = $("#fbloginmodal");
bdiv.addClass("show");
bdiv.find("#DlgButonKapat,#DlgButonIptal").off("click");
bdiv.find("#DlgButonKapat,#DlgButonIptal").on("click",function(){bdiv.removeClass("show");});
bdiv.find("#DlgFacebookButonDegis").off("click");
bdiv.find("#DlgFacebookButonDegis").on("click",function(){veriall("Komut=KODDEGIS",koddegis)});
bdiv.find("#DlgButonTamam").off("click");
bdiv.find("#DlgButonTamam").on("click",function(){
$("#gecismodal").find("#icerik").html("Facebook ile Giri� yap�l�yor...");
$("#gecismodal").find("#baslik").html("L�tfen Bekleyiniz...");	
$("#gecismodal").addClass("show");	
var ggvn = bdiv.find("#DlgFacebookKod").val();
$("#fbloginmodal").removeClass("show");
if(cversiyon==95)
{
location.href="facebook.sdk?k="+ggvn;
return;	
}	
if(cversiyon=="96")
{
mtrapservice.appfacelogin(FacebookAppId,ggvn);	
return;	
}
var fbc = function(fbg)
{
$("#gecismodal").removeClass("show");	
if(fbg==0)
{
dialoguyari("Facebook giri�i yap�lamad� Daha sonra tekrar deneyin.","HATA",null);	
return;	
}
window.FBLogin(ggvn,fbg.authResponse.userID,fbg.authResponse.accessToken);
}
y = document.createElement("script");
y.id = "fblogin"; y.async = !0;
y.src = "https://connect.facebook.net/en_US/sdk.js";	
y.onload = function(){
Fblogin(fbc);
}
document.getElementsByTagName("head")[0].appendChild(y);
})
}
function fbcansel()
{
$("#gecismodal").removeClass("show");	
}
function Fblogin(a)
{
	
 FB.init({
      appId            : FacebookAppId,
      autoLogAppEvents : true,
      xfbml            : true,
      version          : "v12.0"
    });	

FB.login(function(response) {
    if (response.authResponse) {
    a(response);
    } else {
	    return a(0);
	}
},{scope: 'public_profile,email'});	
}
function misayukle()
{
var bdiv = $("#guestloginmodal");
bdiv.addClass("show");
bdiv.find("#DlgButonKapat,#DlgButonIptal").off("click");
bdiv.find("#DlgButonKapat,#DlgButonIptal").on("click",function(){bdiv.removeClass("show");});
bdiv.find("#DlgMisafirButonDegis").off("click");
bdiv.find("#DlgMisafirButonDegis").on("click",function(){veriall("Komut=KODDEGIS",koddegis)});
bdiv.find("#DlgButonTamam").off("click");
bdiv.find("#DlgButonTamam").on("click",function(){
var ggvn = bdiv.find("#DlgMisafirKod").val().trim();	
var gcins = "0";
gcins = bdiv.find("input[name=DlgMisafirCins]:checked").val();
if(ggvn==="")
{
dialoguyari("G�venlik Kodu Girmemi�siniz","Hata",function(){bdiv.find("#DlgMisafirKod").focus();}) ; 
return false;    
}
var data = "Komut=MISAFIRGIR&cinsiyet="+gcins+"&gvn="+ggvn;
veriall(data,misaff) 
});
}
function kayityukle()
{
$("#Mtr6587").addClass("Gizli");
var bdiv = $("#PencereKullKayit");
bdiv.find("#KullKayitUlke").html("");
$.each(window.AyarUlkeListe, function(index) 
{
bdiv.find("#KullKayitUlke").append('<option value="'+index+'">'+window.AyarUlkeListe[index]+'</option>');
});	
bdiv.find("form").off("keydown");
bdiv.find("form").on("keydown",function(e)
{
if (e.key === 'Enter' || e.keyCode === 13)
{
e.preventDefault();
bdiv.find("#KullKayitButonKaydet").trigger("click");	
return false;	
}  
});
bdiv.find("#KullKayitIsimDiv").remove();
bdiv.find("#KullKayitIsimDiv2").remove();
bdiv.find("#KullKayitSehirDiv").remove();
bdiv.find("#KullKayitSehir").remove();
bdiv.find("#KullKayitDogumDiv").remove();
bdiv.find("#KullKayitDogumDiv2").remove();
bdiv.removeClass("Gizli");
bdiv.find("#icerik").html("");
bdiv.find("#KullKayitButonDegis").off("click");
bdiv.find("#KullKayitButonDegis").on("click",function(){
veriall("Komut=KODDEGIS",koddegis)    
}); 
bdiv.find("#KullKayitButonDon").off("click");
bdiv.find("#KullKayitButonDon").on("click",function(){
$("#PencereKullKayit").addClass("Gizli");
girisyukle()
});	
bdiv.find("#KullKayitButonKaydet").off("click");
bdiv.find("#KullKayitButonKaydet").on("click",function(){
var gkull = bdiv.find("#KullKayitStr").val().trim();
var gpass = bdiv.find("#KullKayitSifre").val().trim();
var gpass1 = bdiv.find("#KullKayitSifreTekrar").val().trim();
var gmail = bdiv.find("#KullKayitMail").val().trim();
var ggvn = bdiv.find("#KullKayitKod").val().trim();
var gcins = bdiv.find("#KullKayitCins").val();
var gulke = bdiv.find("#KullKayitUlke").val();
if(gkull==="")
{
bdiv.find("#icerik").html("Nick Girmemi�siniz");
bdiv.find("#KullKayitStr").focus();
return false;    
}
if(gmail==="")
{
bdiv.find("#icerik").html("Mail Adresi Girin");
bdiv.find("#KullKayitMail").focus();
return false;    
}
if(!validateEmail(gmail))
{
bdiv.find("#icerik").html("Ge�erli Bir Mail Adresi Girin");
bdiv.find("#KullKayitMail").focus();
return false;    
}
if(gpass==="")
{
bdiv.find("#icerik").html("�ifre Girmemi�siniz");	
bdiv.find("#KullKayitSifre").focus();
return false;    
}
if(gpass !== gpass1)
{
bdiv.find("#icerik").html("�ifreler Ayn� De�il");		
bdiv.find("#KullKayitSifre").focus();
return false;    
}
if(gcins === "0")
{
bdiv.find("#icerik").html("Cinsiyet Belirleyin");	
bdiv.find("#KKullKayitCins").focus();
return false;    
}
if(ggvn==="")
{
bdiv.find("#icerik").html("G�venlik Kodu Girmemi�siniz");		
bdiv.find("#KullKayitKod").focus();
return false;    
}
$("#gecismodal").find("#icerik").html("Kay�t yap�l�yor...");
$("#gecismodal").find("#baslik").html("L�tfen Bekleyiniz...");
$("#gecismodal").addClass("show");
var data = "&ad=-&soyad=-&sehir=-&dogumgun=-&dogumay=-&dogumyil=-";
data = "Komut=KAYIT&kull="+gkull+"&sifre="+gpass+"&gvn="+ggvn+"&cinsiyet="+gcins+"&ulke="+gulke+"&mail="+gmail+data;
veriall(data,kayitf) 
});
}
function veriall(data,func)
{
var Url = engineURL;
sid = getCookie("sid");
if(sid) Url+= "?sid="+sid;    
P = $.ajax({
url: Url,
cache: !1,
crossDomain: false,
timeout: 1E3 * 5000,
type: "POST",
data: data,
xhrFields: {
withCredentials: !0
},
error :function(J){dialoguyari("Sunucuya ba�lan�l�rken hata olu�tu","Hata",null) ; $("#gecismodal").removeClass("show");}
});
P.done(function(J, y, B) {
try{
J =JSON.parse(J)
kkontrol(J); 
}
catch(e){}
$("#gecismodal").removeClass("show");
return func(J);
});
P.fail(function(P, L, G) {
$("#gecismodal").removeClass("show");
dialoguyari("Sunucuya ba�lan�l�rken hata olu�tu","Hata",null) ;     
});
}
function koddegis(J)
{
if(J.x[0].k=="HATA")
{    
dialoguyari(J.x[0].s,"Hata",null) ; 
return false;    
}   
if(J.x[0].k=="TAMAM")
{    
kodd(J.x[0].s);
var msid = J.x[0].m;
if(msid !== "") setCookie("sid",msid,3600);
}
}
function girisf(J)
{
 $("#gecismodal").removeClass("show");  
$("#PencereKullKayit").addClass("Gizli");  
if(J.x[0].k=="HATA")
{
$("#Mtr6587").find("#icerik").html( J.x[0].s);
return false;
}
if(J.x[0].k=="UYARI")
{
$("#Mtr6587").find("#icerik").html( J.x[0].s);
return false;
}
if(J.x[0].k=="TAMAM")
{
$("div.Mtr24").css("background-image", "url("+J.x[1].s+")");
mydata.odalar = J.x[0].s;
mydata.kull = J.x[1].k;
mydata.hash =  J.x[1].t;
$("#Mtr6587").addClass("Gizli");
anagiris();   
}   
}
function faceff(J)
{
$("#DialogFacebook ,#Mtr6587").addClass("Gizli");
$("#gecismodal").removeClass("show");
if(J.x[0].k=="HATA")
{
dialoguyari(J.x[0].s,"Hata",null) ; 
$("#DialogFacebook ,#Mtr6587").removeClass("Gizli");
return false;
}
if(J.x[0].k=="UYARI")
{
dialoguyari(J.x[0].s,"Uyari",null) ; 
return false;
}
if(J.x[0].k=="TAMAM")
{
$("#PencereFacebookNick").removeClass("Gizli");
$("#PencereFacebookNick").find("#KullFaceNickKaydetButon").off("click");
$("#PencereFacebookNick").find("#KullFaceNickKaydetButon").on("click",function(){
var gnick = 	$("#PencereFacebookNick").find("#KullNickKaydetStr").val().trim();
if(gnick == "")
{
dialoguyari("Nick Belirleyin","Hata",function(){$("#PencereFacebookNick").find("#KullNickKaydetStr").focus();}) ; 
return false;    
}	
data = "Komut=FACENICK&userid="+J.x[0].s+"&userhash="+J.x[0].m+"&usernick="+gnick;
veriall(data,faceff) 
});
}
if(J.x[0].k=="TAMAM2")
{
$("#PencereFacebookNick").addClass("Gizli");
mydata.kull = J.x[0].s;
mydata.hash =  J.x[0].m;
anagiris(); 
}
}
function sunutff(J)
{
if(J.x[0].k=="HATA")
{
dialoguyari(J.x[0].s,"Hata",null) ; 
return false;
}
if(J.x[0].k=="UYARI")
{
dialoguyari(J.x[0].s,"Uyari",null) ; 
return false;
}
if(J.x[0].k=="TAMAM")
{
dialoguyari("�ifreniz mail adresinize g�nderildi. E�er mail gelen kutunuza k�sa s�re i�erisinde gelmezse, spam kutunuzu kontrol ediniz.","Tamam",null);	
}	
}
function misaff(J)
{
$("#gecismodal").removeClass("show");  
if(J.x[0].k=="HATA")
{
dialoguyari(J.x[0].s,"Hata",null) ; 
return false;
}
if(J.x[0].k=="UYARI")
{
dialoguyari(J.x[0].s,"Uyari",null) ; 
return false;
}
if(J.x[0].k=="TAMAM")
{
$("#guestloginmodal").removeClass("show");
$("#PencereKullKayit").addClass("Gizli");  
$("#Mtr6587").addClass("Gizli");
$("div.Mtr24").css("background-image", "url("+J.x[1].s+")");
mydata.odalar = [];
mydata.kull = J.x[0].s;
mydata.hash =  J.x[0].m;
mydata.gitip = 1;
anagiris();   
}
}
function kayitf(J)
{
$("#gecismodal").removeClass("show");  
if(J.x[0].k=="HATA")
{
$("#PencereKullKayit").find("#icerik").html( J.x[0].s); 
return false;
}
if(J.x[0].k=="UYARI")
{
$("#PencereKullKayit").find("#icerik").html( J.x[0].s); 
return false;
}
if(J.x[0].k=="TAMAM")
{
$("#PencereKullKayit").addClass("Gizli");  
$("div.Mtr24").css("background-image", "url("+J.x[1].s+")");
mydata.odalar = J.x[0].s;
mydata.kull = J.x[1].k;
mydata.hash =  J.x[1].t;
$("#Mtr6587").addClass("Gizli");
anagiris();   
}   
}
function kkontrol(J)
{
var hkod = J.x;

for(i=0;i<hkod.length;i++)
{
if(hkod[i].k=="TAMAM" && hkod[i].t=="KODAL") {
kodd(hkod[i].s);	
}

if(hkod[i].k=="HATA" && hkod[i].t!="GIRIS" && hkod[i].t!="KAYIT") {
dialoguyari(hkod[i].s,"Hata",null);
} 
if(hkod[i].t == "GIRIS" || hkod[i].t =="KAYIT"){
if(hkod[i].k=="TAMAM"){
var N = encodeURIComponent(hkod[i+1].k);
var H = hkod[i+1].t;
//setCookie("SiteN",N,3600);
//setCookie("SiteH",H,3600);
//setCookie("SiteM","0",3600);	
}
}
if(hkod[i].t == "MISAFIRGIR" && hkod[i].k=="TAMAM" ){
console.log(hkod);	
var N = encodeURIComponent(hkod[i].s);
var H = hkod[i].m;	
//setCookie("SiteN",N,3600);
//setCookie("SiteH",H,3600);
//setCookie("SiteM","1",3600);
}


}
}
function dialoguyari(a,b,func)
{
$("#alertmodal").addClass("show");
$("#alertmodal").css("z-index","1100");
$("#alertmodal").find("#description").html(a);
$("#alertmodal").find("#modalbaslik").html(b);
$("#alertmodal").find("#DlgButonKapat").off("click");
$("#alertmodal").find("#DlgButonKapat").on("click",function(){
$("#alertmodal").removeClass("show");    
});
$("#alertmodal").find("#DlgButonTamam").off("click");
$("#alertmodal").find("#DlgButonTamam").on("click",function(){
$("#alertmodal").removeClass("show"); 
if (func !== null) func();
});
}
// Ayn� anda Okey ve Batak masalar�ndan gelen davetler birbirini ezmez.
var masaDavetSirasi = [];
var masaDavetPenceresiAcik = false;
function masaDavetiSirayaEkle(davet) {
    if (!davet || !davet.token) return;
    if (masaDavetSirasi.some(function(s){return String(s.no) === String(davet.no) && s.token === davet.token;})) return;
    masaDavetSirasi.push(davet);
    masaDavetSiradakiniGoster();
}
function masaDavetSiradakiniGoster() {
    if (masaDavetPenceresiAcik || !masaDavetSirasi.length) return;
    // Ba�ka bir onay diyalo�u varsa davet ile �st�ne yazma.
    if ($('#onaymodal').hasClass('show')) {
        setTimeout(masaDavetSiradakiniGoster, 350);
        return;
    }
    var davet = masaDavetSirasi.shift();
    if (Date.now() - davet.geldi >= (Number(davet.sure) || 120000)) {
        masaDavetSiradakiniGoster();
        return;
    }
    masaDavetPenceresiAcik = true;
    var icerik = '<div id="Dlgicerik">' + nduzelt(davet.kull) + ' sizi ' + davet.no +
        ' numaral� masaya davet ediyor...<br>Oyunu oynamak ister misiniz?<br>Masa Ayar�: ' + davet.ayarstr + '</div>';
    dialogonay(icerik, 'Masa Daveti', function(){
        masaDavetPenceresiAcik = false;
        masaDavetSirasi.length = 0; // Bir masaya girerken di�er bekleyen davetleri a�ma.
        var paket = {proto:skomuter,veri:[
            {prm:'MASA'},{prm:'OTUR'},{prm:davet.no},{prm:'-1'},{prm:''},{prm:davet.token}
        ]};
        ws.send(jsy(paket));
    });
    $('#onaymodal').find('#DlgButonHayir, #DlgButonKapat').off('click.masaDavet').on('click.masaDavet',function(){
        masaDavetPenceresiAcik = false;
        setTimeout(masaDavetSiradakiniGoster, 100);
    });
    if (String(mydata.lobidata.ses) === '0') {
        var ses = document.getElementById('sesDavetGelen');
        if (ses && typeof ses.play === 'function') {
            var cal = ses.play();
            if (cal && typeof cal.catch === 'function') cal.catch(function(){});
        }
    }
}
function dialogonay(a,b,func)
{
var bdiv =  $("#onaymodal");   
bdiv.addClass("show");
bdiv.find("#description").html(a);
bdiv.find("#modalbaslik").html(b);
bdiv.find("#DlgButonKapat").off("click");
bdiv.find("#DlgButonKapat").on("click",function(){
bdiv.removeClass("show");
});
bdiv.find("#DlgButonHayir").off("click");
bdiv.find("#DlgButonHayir").on("click",function(){
$("#onaymodal").removeClass("show");    
});
bdiv.find("#DlgButonEvet").off("click");
bdiv.find("#DlgButonEvet").on("click",function(){
bdiv.removeClass("show");
if (func !== null) func();
});
}
function dialogtekrarbaglan(gelen)
{
$("#modalTekrarBaglan").addClass("show");
var kmsj = "Ba�lant� Koptu: Ba�lant� Sa�lanamad�";
if("undefined" !== typeof mydata.kmsj &&  null !== mydata.kmsj && mydata.kmsj != "") kmsj = mydata.kmsj;
$("#modalTekrarBaglan").find("#description").html(kmsj); 
mydata.bagli=false;
if(cversiyon=="96")
{
mydata.clk = 1;
try{
mtrapservice.appdrm(3);	
}
catch(e){}	
}
$("#modalTekrarBaglan").find("#DlgButonKapat,#DlgButonTamam").on("click",function(){
if(mydata.session == false)
{
var syf = 	location.pathname+"?Sayfa=Cikis";
location.href = syf;
}
else
{
location.reload();	
}
});
}
function dialoginput(a,b,func)
{
bdiv = $("#modalInput");
bdiv.addClass("show");
bdiv.find("#modalbaslik").html(a);
bdiv.find("#DlgInputDiv").html(b);
bdiv.find("#DlgInputStr").val("");
bdiv.find("#DlgButonKapat, #DlgButonIptal").off("click");
bdiv.find("#DlgButonKapat, #DlgButonIptal").on("click",function(){
$("#modalInput").removeClass("show"); 
$("#modalInput").find(".bansec").remove();
});
bdiv.find("#DlgButonTamam").off("click");
bdiv.find("#DlgButonTamam").on("click",function(){
if (func !== null) func($("#modalInput").find("#DlgInputStr").val());
});
}

// V48: no extra modal or CSS. Text inserted with .text(), never as HTML.
var nickTalepSatirlar=[];
// V49: mevcut Nick Onaylayabilir yetkisi, ROOT icin de ayni bit.
function nickTalepYetkili(){
 var d=typeof mydata!=='undefined'&&mydata.lobidata;
 return !!(d&&Number(d.yetkis)>0&&(Number(d.yetkib)&262144)!==0);
}
function nickTalepYetkiTemizle(){
 if(nickTalepYetkili())return;
 nickTalepSatirlar=[];
 $('.nicktalepBildirim').remove();
 $('#AdminMenuSecim option[value="248"]').remove();
 $('#adminnickdegistalep').hide().find('#nicktalepListesi').empty();
 $('#adminnickdegistalep').find('#nicktalepDetay,#nicktalepDurum,#nicktalepSayisi').text('');
 $('#adminnickdegistalep').find('button').prop('disabled',true);
}
function nickTalepGonder(cmd,arg){
 if(cmd!=='TALEP'&&!nickTalepYetkili()){nickTalepYetkiTemizle();return false;}
 if(typeof wss==='undefined'||!wss||wss.readyState!==1||typeof ws==='undefined'||!ws||typeof ws.send!=='function'){
  if(cmd!=='TALEP')$('#adminnickdegistalep #nicktalepDurum').text('Sunucu ba�lant�s� kapal�.');
  dialoguyari('Sunucu ba�lant�s� kapal�.','Bilgi',null);return false;
 }
 try{ws.send(jsy({proto:skomuter,veri:[{prm:'NICKDEGTALEP'},{prm:cmd},{prm:arg==null?'':arg}]}));return true;}
 catch(e){if(cmd!=='TALEP')$('#adminnickdegistalep #nicktalepDurum').text('��lem g�nderilemedi.');dialoguyari('��lem g�nderilemedi. Tekrar deneyiniz.','Bilgi',null);return false;}
}
function nickTalepPanelAc(p){
 if(!nickTalepYetkili()){nickTalepYetkiTemizle();return;}
 p.show();p.find('#nicktalepDurum').text('Y�kleniyor...');
 p.find('#nicktalepYenile').off('.nickTalep').on('click.nickTalep',function(){nickTalepGonder('LISTE');});
 p.find('#nicktalepListesi').off('.nickTalep').on('change.nickTalep',function(){nickTalepSecim(p);});
 p.find('#nicktalepOnay,#nicktalepRed').off('.nickTalep').on('click.nickTalep',function(){
  var id=Number(p.find('#nicktalepListesi').val()),r=nickTalepSatirlar.find(function(x){return Number(x.id)===id;});if(!r)return;
  var onay=this.id==='nicktalepOnay';dialogonay(nduzelt(r.eski_nick)+' \u2192 '+nduzelt(r.yeni_nick)+(onay?' nick de�i�imi onaylans�n m�?':' talebi reddedilsin mi?'),'Onay',function(){
   if(nickTalepGonder(onay?'ONAY':'RED',id)){p.find('#nicktalepDurum').text('��lem g�nderildi.');}
  });
 });nickTalepGoster(p,[]);nickTalepGonder('LISTE');
}
function nickTalepSecim(p){
 var id=Number(p.find('#nicktalepListesi').val()),r=nickTalepSatirlar.find(function(x){return Number(x.id)===id;});
 p.find('#nicktalepOnay,#nicktalepRed').prop('disabled',!r);
 p.find('#nicktalepDetay').text(r?'Eski nick: '+r.eski_nick+' | Yeni nick: '+r.yeni_nick+' | Salon: '+r.port+' | Tarih: '+(r.zaman||''):'');
}
function nickTalepGoster(p,rows){
 var l=p.find('#nicktalepListesi'),old=l.val();nickTalepSatirlar=Array.isArray(rows)?rows:[];l.empty();
 nickTalepSatirlar.forEach(function(r){$('<option>').val(String(r.id)).text(r.eski_nick+' \u2192 '+r.yeni_nick).appendTo(l);});
 l.val(old);p.find('#nicktalepSayisi').text('Liste adedi: '+nickTalepSatirlar.length);nickTalepSecim(p);
}
function nickTalepAl(cmd,rows){
 var r=(rows||[])[0]||{},p=$('#AdminAltKisim #adminnickdegistalep');
 if((cmd==='NICKDEGTALEPLISTE'||cmd==='NICKDEGTALEPBILDIRIM'||r.admin)&&!nickTalepYetkili()){nickTalepYetkiTemizle();return;}
 if(cmd==='NICKDEGTALEPLISTE'){nickTalepGoster(p,rows);p.find('#nicktalepDurum').text('');return;}
 if(cmd==='NICKDEGTALEPBILDIRIM'){
  var lobby=$(mydata.pencere['lobi0']).find('#SalonYaziTahtasi');if(!lobby.length)return;
  var div=$('<div class="RenkAdminAvatarAktifLog Yazilar OrtaFont nicktalepBildirim">').text('*** ');
  $('<button type="button" class="btn btn-danger nicktalepOnayAc">').text('[Nick De�i�im Talebi]').appendTo(div);
  div.append(document.createTextNode(' : '+r.eski_nick+' \u2192 '+r.yeni_nick+' onay bekliyor.'));lobby.append(div);lobiscrl();return;
 }
 if(cmd==='NICKDEGTALEPDURUM'){var l=$(mydata.pencere['lobi0']).find('#SalonYaziTahtasi');$('<div class="RenkAdminAvatarAktifLog Yazilar OrtaFont">').text('*** '+String(r.mesaj||'')).appendTo(l);lobiscrl();if(r.live)dialoguyari(nduzelt(String(r.mesaj||''))+(Number(r.killAfter)>0?'<br>Oturumunuz 10 saniye sonra kapat�lacakt�r.':''),'Bilgi',null);return;}
 if(r.admin){p.find('#nicktalepDurum').text(r.mesaj||'');dialoguyari(nduzelt(String(r.mesaj||'')),'Bilgi',null);}
 else dialoguyari(nduzelt(String(r.mesaj||''))+(r.ok?'<br>Onayland���nda bilgilendirileceksiniz. Yeni nickiniz ve mevcut �ifrenizle giri� yapabilirsiniz.':''),'Bilgi',null);
}
$(document).on('click','.nicktalepOnayAc',function(){
 if(!nickTalepYetkili()){nickTalepYetkiTemizle();return;}
 var p=mydata.pencere&&mydata.pencere['admin0'],t=mydata.tablar&&mydata.tablar['admin0'];
 var sel=$(p).find('#AdminMenuSecim');if(!sel.length)return;if(!sel.find('option[value=248]').length)return;
 if(t)$(t).trigger('click');else {var adminTab=$('#AnaTablar > div').filter(function(){return $(this).find('#TabBaslik').text()==='Admin';});adminTab.trigger('click');}
 sel.val('248').trigger('change');
});

/* Batak el kartlari: ekran olcegi degisse bile kirpilmasin. */
function batakZoomKartaKaydir(ust, kart) {
    var ustKutu = ust.getBoundingClientRect();
    var kartKutu = kart.getBoundingClientRect();
    var kaydir = kartKutu.bottom - Math.min(ustKutu.bottom, window.innerHeight) + 7;
    if (kaydir > 0) ust.scrollTop = Math.min(ust.scrollHeight - ust.clientHeight, ust.scrollTop + Math.ceil(kaydir));
}
/* Batak: zoom veya dar ekran eldeki kartlari kirpiyorsa once hafif kucult. */
function batakZoomKartlariKucult(ust, el) {
    var kartlar = Array.prototype.slice.call(el.querySelectorAll('.BatakJsKartWH'));
    var kaplar = Array.prototype.slice.call(el.querySelectorAll('.BatakKartKapla'));
    if (!kartlar.length) return;

    // Dizayn her yeniden hesaplandiginda normal boyuta don; tasma yoksa hic dokunma.
    kartlar.forEach(function (kart) {
        kart.style.removeProperty('width');
        kart.style.removeProperty('height');
    });
    kaplar.forEach(function (kap) { kap.style.removeProperty('margin-left'); });
    el.style.removeProperty('height');
    el.style.removeProperty('padding-left');

    var bazGenislik = parseFloat(window.getComputedStyle(kartlar[0]).width);
    var bazYukseklik = parseFloat(window.getComputedStyle(kartlar[0]).height);
    var bazElYukseklik = parseFloat(window.getComputedStyle(el).height);
    if (!(bazGenislik > 0 && bazYukseklik > 0 && bazElYukseklik > 0)) return;

    function tasiyorMu() {
        var cerceve = ust.getBoundingClientRect();
        var elRect = el.getBoundingClientRect();
        var sagSinir = Math.min(cerceve.right, window.innerWidth);
        var altSinir = Math.min(cerceve.bottom, window.innerHeight);
        var yatayTasma = kaplar.some(function (kap) {
            if (!kap.getClientRects().length || window.getComputedStyle(kap).visibility === 'hidden') return false;
            return kap.getBoundingClientRect().right > sagSinir + 2;
        });
        return yatayTasma || elRect.bottom > altSinir - 3;
    }
    if (!tasiyorMu()) return;

    // En fazla %20 kucult. Daha fazlasi kartlari okumayi zorlastirir.
    for (var olcek = 0.95; olcek >= 0.799; olcek -= 0.05) {
        var kW = Math.round(bazGenislik * olcek);
        var kH = Math.round(bazYukseklik * olcek);
        kartlar.forEach(function (kart) {
            kart.style.setProperty('width', kW + 'px', 'important');
            kart.style.setProperty('height', kH + 'px', 'important');
        });
        kaplar.forEach(function (kap, i) {
            var ilkKart = i === 0 || kap.classList.contains('BatakAltKartIlk') || kap.classList.contains('BatakUstKartIlk');
            kap.style.setProperty('margin-left', ilkKart ? '0px' : '-' + (kW / 2.3).toFixed(1) + 'px', 'important');
        });
        el.style.setProperty('height', Math.ceil(bazElYukseklik * olcek) + 'px', 'important');
        el.style.setProperty('padding-left', Math.max(0, Math.round(19 * olcek)) + 'px', 'important');
        if (!tasiyorMu()) break;
    }
}
function batakZoomEliKontrol(masa, sifirla) {
    if (!masa || !masa.length) return;
    var ust = masa.find('#MasaBatakUst').get(0);
    var el = masa.find('#BatakAltKartDis').get(0);
    var alan = masa.find('#MasaIcerikDiv').get(0);
    if (!ust || !el || !alan) return;
    var buton = $(alan).children('.BatakZoomEliButon');
    if (!el.getClientRects().length || !$(el).is(':visible')) {
        if (buton.length) buton.hide();
        return;
    }
    if (sifirla) {
        ust.classList.remove('BatakKartTasma');
        ust.scrollTop = 0;
        // Sadece Batak, ve sadece gercek tasma varsa kartlari kucult.
        batakZoomKartlariKucult(ust, el);
    }
    var cerceve = ust.getBoundingClientRect();
    var kart = el.getBoundingClientRect();
    var altSinir = Math.min(cerceve.bottom, window.innerHeight);
    var tasma = kart.bottom > altSinir - 3 || kart.top < cerceve.top - 3;
    if (tasma) {
        ust.classList.add('BatakKartTasma');
        // CSS'de tablo otomatik boylanir; gercek scroll yuksekligi okunur.
        void ust.offsetHeight;
        if (!buton.length) {
            buton = $('<button type="button" class="BatakZoomEliButon" aria-label="Batak kartlarimi goster">Kartlarim &#8595;</button>');
            $(alan).append(buton);
            buton.on('click', function () {
                batakZoomKartaKaydir(ust, el);
                batakZoomEliKontrol(masa, false);
            });
        }
        // Ekran kisa ise eldeki kartlari otomatik gorunur alana getir.
        if (sifirla || !ust.__batakZoomIlkKaydirma) {
            batakZoomKartaKaydir(ust, el);
            ust.__batakZoomIlkKaydirma = true;
        }
    }
    if (buton.length) {
        var gorunur = el.getBoundingClientRect();
        var kutu = ust.getBoundingClientRect();
        var alttaKesiliyor = gorunur.bottom > Math.min(kutu.bottom, window.innerHeight) - 3;
        var kaydirilabilir = ust.scrollHeight > ust.clientHeight + 3;
        if (alttaKesiliyor && kaydirilabilir) {
            var alanRect = alan.getBoundingClientRect();
            buton.css('top', Math.max(4, Math.min(kutu.bottom, window.innerHeight) - alanRect.top - 38) + 'px');
            buton.show();
        } else {
            buton.hide();
        }
    }
}
function batakZoomEliTakip(masa) {
    var el = masa.find('#BatakAltKartDis').get(0);
    var ust = masa.find('#MasaBatakUst').get(0);
    if (!el || !ust || el.__batakZoomTakip) return;
    el.__batakZoomTakip = true;
    var guncelle = function () {
        if (el.__batakZoomRaf) return;
        el.__batakZoomRaf = window.requestAnimationFrame(function () {
            el.__batakZoomRaf = 0;
            if (el.isConnected) batakZoomEliKontrol(masa, false);
        });
    };
    if (window.MutationObserver) {
        var gozlem = new MutationObserver(guncelle);
        gozlem.observe(el, {subtree:true, attributes:true, attributeFilter:['style','class']});
        el.__batakZoomObserver = gozlem;
    }
    $(ust).on('scroll.batakZoom', guncelle);
}
var mtrLayoutViewport = null;

function mtrLayoutHeight(width, height) {
if (window.MtrIOSKeyboardFix) return window.MtrIOSKeyboardFix.height(height);
    if (!/Android/i.test(navigator.userAgent)) return height;

    var orientation = window.screen.orientation;
    var angle = orientation ? orientation.angle : window.orientation;
    var previous = mtrLayoutViewport;
    var active = document.activeElement;
    var editing = active && (
        active.isContentEditable ||
        /^(INPUT|TEXTAREA)$/.test(active.tagName)
    );

    if (
        previous &&
        previous.angle === angle &&
        Math.abs(previous.width - width) < 2 &&
        previous.height - height > 120 &&
        (editing || previous.keyboard)
    ) {
        previous.keyboard = true;
        return previous.height;
    }

    mtrLayoutViewport = {
        width: width,
        height: height,
        angle: angle,
        keyboard: false
    };

    return height;
}
function mobilGonderBoyutTakibi() {
    function guncelle(buton) {
        var genislik = buton.getBoundingClientRect().width;

        if (genislik > 0) {
            $(buton).toggleClass("mobilGonderIkon", genislik < 75);
        }
    }

    if (!mobilGonderBoyutTakibi.observer) {
        mobilGonderBoyutTakibi.observer = new ResizeObserver(function(entries) {
            entries.forEach(function(entry) {
                guncelle(entry.target);
            });
        });
    }

    document.querySelectorAll('[id="GonderButonMobilDiv"]').forEach(function(buton) {
        if (!buton.mobilGonderIzleniyor) {
            mobilGonderBoyutTakibi.observer.observe(buton);
            buton.mobilGonderIzleniyor = true;
        }

        guncelle(buton);
    });
}
// V75: shared mobile table header and original radio panel; no duplicate player.
var mtrMobilMasa75 = (function(){
    var activeKey='', originalParent=null, originalNext=null, originalTop='', originalRight='', frame=0, installed=false, open=false;
    function byId(id){return document.getElementById(id);}
    function css(){
        if(byId('MtrMobilMasa75Style'))return;
        var s=document.createElement('style');s.id='MtrMobilMasa75Style';s.textContent=
            '.mtr-masa-radio75,.mtr-masa-radio-break75{display:none!important;}'+
            '#PencereAna.mtr-mobil-masa75 #AnaUstPanel{display:none!important;height:0!important;min-height:0!important;}'+
            '#PencereAna.mtr-mobil-masa75 #AnaTabicerik #MasaButonExtPanel{display:none!important;}'+
            '#PencereAna.mtr-mobil-masa75 #AnaTabicerik .mtr-masa-radio75{display:inline-flex!important;align-items:center;justify-content:center;flex-shrink:0;}'+
            '#PencereAna.mtr-mobil-masa75 #AnaTabicerik .mtr-masa-radio75[aria-expanded="true"]{outline:2px solid #69baff;outline-offset:-2px;}'+
            'body.EkranYatay #PencereAna.mtr-mobil-masa75 #AnaTabicerik .mtr-masa-radio-break75{display:block!important;clear:both;}'+
            '#PencereAna.mtr-mobil-masa75 #AnaUstPanelExt.mtr-radio-panel75{position:fixed!important;z-index:1200!important;float:none!important;width:min(220px,calc(100vw - 16px))!important;max-height:calc(100vh - 16px)!important;max-height:calc(100dvh - 16px)!important;overflow:auto!important;height:auto!important;box-sizing:border-box;padding:10px!important;background:#222!important;border:1px solid #777;border-radius:6px;}'+
            /* V76: reset the lobby's vertically centered children inside the floating radio panel. */
            '#PencereAna.mtr-mobil-masa75 #AnaUstPanelExt.mtr-radio-panel75 > .DivOrtala{position:relative!important;top:auto!important;bottom:auto!important;left:auto!important;right:auto!important;transform:none!important;float:none!important;display:block!important;width:100%!important;margin:0 0 8px!important;box-sizing:border-box;}'+
            '#PencereAna.mtr-mobil-masa75 #AnaUstPanelExt.mtr-radio-panel75 > .DivOrtala:last-child{margin-bottom:0!important;}'+
            '#PencereAna.mtr-mobil-masa75 #AnaUstPanelExt.mtr-radio-panel75 #RadioPlayer{height:auto!important;min-height:55px;padding:4px 6px!important;overflow:visible!important;white-space:normal;}'+
            '#PencereAna.mtr-mobil-masa75 #AnaUstPanelExt.mtr-radio-panel75 #RadioPlayer > div:first-child{top:auto!important;height:auto!important;min-height:28px;display:flex;align-items:center;justify-content:center;gap:4px;}'+
            '#PencereAna.mtr-mobil-masa75 #AnaUstPanelExt.mtr-radio-panel75 #RadioPlayer > div:nth-child(2){height:auto!important;min-height:20px;}'+
            '#PencereAna.mtr-mobil-masa75 #AnaUstPanelExt.mtr-radio-panel75 #radio_song_title{left:auto!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'+
            '#PencereAna.mtr-mobil-masa75 #AnaUstPanelExt.mtr-radio-panel75 > .DivOrtala > .OrtaFont{width:100%;}'+
            '#PencereAna.mtr-mobil-masa75:not(.mtr-radio-open75) #AnaUstPanelExt.mtr-radio-panel75{display:none!important;}'+
            '#PencereAna.mtr-mobil-masa75.mtr-radio-open75 #AnaUstPanelExt.mtr-radio-panel75{display:block!important;}';
        (document.head||document.documentElement).appendChild(s);
    }
    function page(){var root=byId('AnaTabicerik');return root&&Array.prototype.find.call(root.children,function(n){return n.id===activeKey;});}
    function button(){
        var p=page();if(!p||!activeKey||!byId('RadioPlayer'))return null;
        var existing=p.querySelector('.mtr-masa-radio75');if(existing)return existing;
        var invite=p.querySelector('#MasaOkeyButonDavet,.m101-invite-tool,.pst-native-tools .pst-tool-labelled,.tvl-native-tools .tvl-tool-labelled');
        if(!invite)return null;
        var native=invite.id==='MasaOkeyButonDavet';
        var cls=native?'butonMasaSag btn butonIcon':p.querySelector('.m101-native-tools')?'m101-btn btn butonIcon':p.querySelector('.pst-native-tools')?'pst-btn pst-tool btn butonIcon':'tvl-btn tvl-tool btn butonIcon';
        var b=document.createElement('button');b.type='button';b.className=cls+' butonKirmizi mtr-masa-radio75';b.title='Radyo';b.setAttribute('aria-label','Radyo');b.setAttribute('aria-controls','AnaUstPanelExt');b.setAttribute('aria-expanded','false');
        var i=document.createElement('i');i.className='bi bi-boombox';i.setAttribute('aria-hidden','true');b.appendChild(i);
        invite.parentNode.insertBefore(b,invite);
        if(native){var br=document.createElement('div');br.className='mtr-masa-radio-break75';invite.parentNode.insertBefore(br,invite);}
        return b;
    }
    function setOpen(value){
        var root=byId('PencereAna'),ext=byId('AnaUstPanelExt');open=!!value&&!!activeKey&&!!root&&!!ext;
        if(root)root.classList.toggle('mtr-radio-open75',open);
        document.querySelectorAll('#AnaTabicerik .mtr-masa-radio75[aria-expanded="true"]').forEach(function(n){n.setAttribute('aria-expanded','false');});
        if(!activeKey||!ext)return;
        ext.classList.toggle('Gizli',!open);
        if(!open)return;
        var b=button();if(!b){setOpen(false);return;}b.setAttribute('aria-expanded','true');
        var r=b.getBoundingClientRect(), h=window.innerHeight, w=window.innerWidth, box=ext.getBoundingClientRect();
        var left,top=r.top;
        if(r.left>=box.width+14)left=r.left-box.width-6;
        else if(w-r.right>=box.width+14)left=r.right+6;
        else{left=Math.max(8,w-box.width-8);top=r.bottom+6;}
        ext.style.top=Math.max(8,Math.min(top,h-box.height-8))+'px';
        ext.style.right=Math.max(8,w-left-box.width)+'px';
    }
    function install(){if(installed)return;installed=true;css();
        document.addEventListener('click',function(e){
            if(!activeKey)return;
            var b=e.target.closest&&e.target.closest('.mtr-masa-radio75');
            if(b&&page()&&page().contains(b)){e.preventDefault();e.stopPropagation();setOpen(!open);return;}
            var ext=byId('AnaUstPanelExt');if(open&&ext&&!ext.contains(e.target))setOpen(false);
        },true);
        document.addEventListener('keydown',function(e){if(open&&e.key==='Escape'){setOpen(false);e.stopPropagation();}},true);
    }
    function sync(w,h,mobile){
        var root=byId('PencereAna'),header=byId('AnaUstPanel'),ext=byId('AnaUstPanelExt');
        if(!root||!header)return false;install();
        var t=document.querySelector('#AnaTablar .tabAktif [id="TabIDDiv"]');var key=t?t.textContent.trim():'';
        var next=mobile&&w>h&&/^(masa|izle)\d+$/.test(key)?key:'';
        if(next!==activeKey){setOpen(false);activeKey=next;}
        root.classList.toggle('mtr-mobil-masa75',!!next);
        if(!next){
            if(originalParent&&ext){originalParent.insertBefore(ext,originalNext&&originalNext.parentNode===originalParent?originalNext:null);ext.classList.remove('mtr-radio-panel75');ext.style.top=originalTop;ext.style.right=originalRight;}
            originalParent=originalNext=null;root.classList.remove('mtr-radio-open75');open=false;return false;
        }
        if(ext&&!originalParent){originalParent=ext.parentNode;originalNext=ext.nextSibling;originalTop=ext.style.top;originalRight=ext.style.right;root.insertBefore(ext,header.nextSibling);ext.classList.add('mtr-radio-panel75');}
        button();setOpen(open);return true;
    }
    function afterLayout(){if(!activeKey)return;button();setOpen(open);if(!frame)frame=window.requestAnimationFrame(function(){frame=0;if(activeKey){button();setOpen(open);}});}
    return {sync:sync,afterLayout:afterLayout};
})();

function dizayn()
{
var otip = "";
if("undefined" !== typeof mydata && "undefined" !== typeof mydata.lobidata && "undefined" !== typeof mydata.lobidata.otip) otip = mydata.lobidata.otip;
var wingenis = window.MtrIOSKeyboardFix ? window.MtrIOSKeyboardFix.width(En()) : En();
var winyuksek = mtrLayoutHeight(wingenis, Boy());
$("body").removeClass("ScrollSifir Mtr16782 Mtr16784 Mtr16788 Mtr16781 W700 W600 W450 WH500 EkranYatay EkranDikey");
if(mydata.isM){$("body").addClass("IlkMobil")}else{$("body").addClass("Mtr15472");}
if(wingenis>499 && winyuksek>499) {
}
else {$("body").addClass("ScrollSifir"); }
if (wingenis<1051) {$("body").addClass("Mtr16782");}
$("#PencereAna").removeClass("MasaGorunur");
if(wingenis<500 || winyuksek<500) {
$("body").addClass("WH500");
if(/^masa\d+$/.test($(".tabAktif").find("#TabIDDiv").text())){
$("#PencereAna").addClass("MasaGorunur")} 
else {$("#PencereAna").removeClass("MasaGorunur")}
}
if(winyuksek<801) {$("body").addClass("Mtr16784");}
if(winyuksek<401) {$("body").addClass("Mtr16788");}
if(wingenis<801) {$("body").addClass("Mtr16781");} 
if(wingenis<701) {$("body").addClass("W700");} 
if(wingenis<601) {$("body").addClass("W600");} 
if(wingenis<451) {$("body").addClass("W450");} 
if(wingenis>winyuksek) {$("body").addClass("EkranYatay");}else{ $("body").addClass("EkranDikey");}
sgenis =wingenis;
if(sgenis<500)
{
$("div.IconYaziTp").attr("style","overflow:unset");	
$("div#GonderButonMobilDiv").show();
$("div#GonderButonDiv").hide();
}
else
{
$("div#GonderButonMobilDiv").hide();
$("div#GonderButonDiv").show();
$("div.IconYaziTp").removeAttr("style");
}
mobilGonderBoyutTakibi();
var mtrMobilMasaAktif75 = mtrMobilMasa75.sync(wingenis,winyuksek,!!mydata.isM);
var AUPnl = mtrMobilMasaAktif75 ? 0 : $("#AnaUstPanel").height();
var ATPnl = $("#AnaTabPanel").height();
var AAp = Math.ceil(winyuksek - (AUPnl+ATPnl));
var akben = $("#AnaTabicerik").children("div:not('.Gizli')");
var masaAlan = akben.find("#MasaIcerikDiv").first();
var masaKullanilabilirW = masaAlan.length && masaAlan.width() > 0 ? masaAlan.width() : wingenis;
var masaKullanilabilirH = masaAlan.length && masaAlan.height() > 0 ? masaAlan.height() : winyuksek;
var aktifBatakMasa = akben.hasClass("BTK") || akben.find("#MasaBatakUst").length > 0;
var batakIkiSatir = masaKullanilabilirW < 540 && wingenis <= winyuksek;
var batakKartW = Math.ceil((wingenis * 0.085 + winyuksek * 0.085) / 2);
if (batakKartW > 95) batakKartW = 95;
if (batakKartW < 55) batakKartW = 55;
if (masaKullanilabilirW < 1100) {
    var kartSiraAdedi = batakIkiSatir ? 7 : 13;
    var kartYerKatsayisi = kartSiraAdedi - (kartSiraAdedi - 1) / 2.3;
    batakKartW = Math.min(batakKartW, Math.floor((masaKullanilabilirW - 22) / kartYerKatsayisi));
    if (masaKullanilabilirH < 380) batakKartW = Math.min(batakKartW, Math.max(42, Math.floor(masaKullanilabilirH * 0.21)));
    batakKartW = Math.max(65, batakKartW);
}
var batakKartH = Math.ceil(batakKartW * 1.455);
var batakOrtaOran = 0.88;
if (masaKullanilabilirW < 700 || masaKullanilabilirH < 660) batakOrtaOran = 0.82;
if (masaKullanilabilirW < 480 || masaKullanilabilirH < 480) batakOrtaOran = 0.75;
var batakOrtaKartW = Math.max(32, Math.round(batakKartW * batakOrtaOran));
var batakOrtaKartH = Math.ceil(batakOrtaKartW * 1.455);
var YKSln = akben.find("#YaziKutusuSalon").height();
$("#AnaAltPanel").height(AAp);
var SlnUM = akben.find("#SalonUstMenu").height();
var SlnOK = Math.ceil(AAp - (YKSln+SlnUM));
$("#SalonOrtaKisim").height(SlnOK);
var SlNLs = $("#SalonListeButonAlani").height();
var SlnOK = Math.ceil(AAp - (SlNLs+3));
$("#SalonNickContainer").height((SlnOK));
if(aktifBatakMasa){
try{
if(wingenis<500)
{
akben.find("#MasaBatakUst").css({"top":"50px"}); 	
}	
else
{
akben.find("#MasaBatakUst").css({"top":"0px"}); 		
}	

var MSUST = akben.find("#MasaBatakUst").height();
var MSORT = 0;
var MUSTC = akben.find("#MasaBatakUst").get(0).getBoundingClientRect();
// Ust oyun alani cok kisaldiginda ortadaki dort karti ayrica sinirla.
if (MSUST > 0) {
    var ortaKartSiniri = Math.floor((MSUST * 0.54) / (1.455 * 2.04));
    batakOrtaKartW = Math.max(24, Math.min(batakOrtaKartW, ortaKartSiniri));
    batakOrtaKartH = Math.ceil(batakOrtaKartW * 1.455);
}
akben.find("#BatakOrtaKartlar").height(Math.ceil(batakOrtaKartH * 2.04));
akben.find("#BatakOrtaKartlar").width(Math.ceil(batakOrtaKartW * 2.2));
akben.find("#BatakOrtaKartlar").css("top", -Math.min(20, Math.round(batakOrtaKartH * 0.20)) + "px");
akben.find("#MasaGeriSayimDiv").css({"right":"75px"});
if(wingenis>500)
{
akben.find("#MasaGeriSayimDiv").css({"top":"35px"});
}
else
{
akben.find("#MasaGeriSayimDiv").css({"top":"15px"});
}
var kgen = batakOrtaKartW;
var kyuk = batakOrtaKartH;
akben.find(".BatakJsOrtaKartUst").css({"margin-top":"0px","margin-left":(kgen  / 2)+"px","background-size":"100% 100%","background-repeat":"no-repeat","background-position":"center center"});
akben.find(".BatakJsOrtaKartSag").css({"margin-top":(kyuk/2)+"px","margin-left":(kgen)+"px","background-size":"100% 100%","background-repeat":"no-repeat","background-position":"center center"});
akben.find(".BatakJsOrtaKartSol").css({"margin-top":(kyuk/2)+"px","margin-left":"0px","background-size":"100% 100%","background-repeat":"no-repeat","background-position":"center center"});
akben.find(".BatakJsOrtaKartAlt").css({"margin-top":(kyuk)+"px","margin-left":(kgen  / 2)+ "px","background-size":"100% 100%","background-repeat":"no-repeat","background-position":"center center"});
}
catch(e){}
}
else{
var MSUST = akben.find("#MasaOkeyUst").height();
var MSORT = akben.find("#MasaOkeyOrta").height();
}
var MSMCT = Math.ceil(AAp - (MSUST+MSORT+akben.find("#YaziKutusuMasa").height())); 
akben.find("#MasaMesajContainer").height(MSMCT);
akben.find("#OzelYaziAlani").height(AAp - akben.find("#YaziKutusuOzel").height());
akben.find("#AdminAltKisim").height(AAp - akben.find("#AdminUstKisim").height());
$("#AnaUstPanelExt").removeClass("AnaUstPanelExtPos").removeClass("Gizli");
$("#AnaUstPanelExtButon").removeClass("PanelAktifButon");

try{
K= !1;
var AoT = $("#AnaUstPanelExt").offset().top;
if(wingenis<600 || AoT > 25 || $(".tabAktif").find("#TabIDDiv").text().indexOf("masa")>-1)K=!0;
1 == K ? ($("#AnaUstPanelExt").addClass("AnaUstPanelExtPos").addClass("Gizli"),$("#AnaUstPanelExtButon").removeClass("Gizli")) : ($("#AnaUstPanelExt").removeClass("AnaUstPanelExtPos").removeClass("Gizli"),$("#AnaUstPanelExtButon").addClass("Gizli"),pky=0)	
}
catch(e){}
mtrMobilMasa75.afterLayout();
var shtml = ":root{scroll-behavior:auto !important;}";
shtml+= ".OkeyTasBoyutu {";
var J = (((wingenis * (0.050))+(winyuksek * (0.035)))/2);
if(J < 20) J = 20;
if(J > 50) J = 50;
if (masaKullanilabilirW < 1050) {
  J = Math.min(J, Math.max(46, Math.floor((masaKullanilabilirW - 40) / 15)));
}
J = Math.ceil(J);
var JH = Math.ceil(J * (1.375));
shtml+= "width:"+J+"px !important;height:"+JH+"px;}";
var cth = Math.floor(J);
akben.find("#Mtr3687").attr("width",cth);
akben.find("#Mtr3687").attr("height",cth);
akben.find("#Mtr3687").removeClass("Gizli");
shtml+= ".OkeyTasBoyutuAcilanEl {";
var J = ((wingenis * 0.042+winyuksek * 0.018)/2); 
if(J < 15) J = 15;
if(J > 25) J = 25;
J = Math.ceil(J);
JH = Math.ceil(J * 1.375);
shtml+= "width:"+J+"px !important;height:"+JH+"px;}";
shtml+= ".IconMt {";
var J = ((wingenis * 0.05+winyuksek * 0.05)/2);
if(J < 15) J = 15;
if(J > 30) J = 30;
J = Math.ceil(J);
shtml+= "width:"+J+"px !important;height:"+J+"px;}";
shtml+= ".IconSmileyYazi {";
var J = (((wingenis * window.AyarIconSmileyYaziWdCarpan)+(winyuksek * window.AyarIconSmileyYaziHgCarpan))/4); 
if(J < window.AyarIconSmileyYaziMinPx) J = window.AyarIconSmileyYaziMinPx;
if(J > window.AyarIconSmileyYaziMaxPx) J = window.AyarIconSmileyYaziMaxPx;
J = Math.ceil(J);
shtml+= "width:auto !important;height:"+J+"px !important;}";
shtml+= ".IconO {";
var J = (((wingenis * window.AyarIconOWdCarpan)+(winyuksek * window.AyarIconOHgCarpan))/4);  
if(J < window.AyarIconOMinPx) J = window.AyarIconOMinPx;
if(J > window.AyarIconOMaxPx) J = window.AyarIconOMaxPx;
J = Math.ceil(J);
shtml+= "width:"+J+"px !important;height:"+J+"px !important;}";
shtml += "#GulNesneDiv {display: grid; grid-template-columns: repeat(auto-fill, minmax("+J+"px, 1fr)); width:90%;max-width:"+(J*(window.AyarSmileySatirAdet+1))+"px;justify-items: center;}";
shtml+= ".IconB {";
var J = ((wingenis * 0.06+winyuksek * 0.06)/2);
if(J < 34) J = 34;
if(J > 62) J = 62;
J = Math.ceil(J);
shtml+= "width:"+J+"px !important;height:"+J+"px;}";
var bs = 40 - 11;
var mf = Math.ceil(11+bs * (wingenis - 240) / (7680 - 240));
if("undefined" !== typeof  mydata && "undefined" !== typeof  mydata.lobidata && "undefined" !== typeof  mydata.lobidata.yazibyk)
{
if(mydata.lobidata.yazibyk=="0")mf = mf-2;
if(mydata.lobidata.yazibyk=="1")mf = mf-1;
if(mydata.lobidata.yazibyk=="3")mf = mf+1;
if(mydata.lobidata.yazibyk=="4")mf = mf+2;
}
shtml+= ".OrtaFont, .btn {font-size:"+mf+"px;}";
var bs = 60 - 14;
var mf = Math.ceil(14+bs * (wingenis - 240) / (7680 - 240));
if("undefined" !== typeof  mydata && "undefined" !== typeof  mydata.lobidata && "undefined" !== typeof  mydata.lobidata.yazibyk)
{
if(mydata.lobidata.yazibyk=="0")mf = mf-2;
if(mydata.lobidata.yazibyk=="1")mf = mf-1;
if(mydata.lobidata.yazibyk=="3")mf = mf+1;
if(mydata.lobidata.yazibyk=="4")mf = mf+2;
}
shtml+= ".FontB {font-size:"+mf+"px;}";
var bs = 32 - 9;
var mf = Math.ceil(9+bs * (wingenis - 240) / (7680 - 240));
if("undefined" !== typeof  mydata && "undefined" !== typeof  mydata.lobidata && "undefined" !== typeof  mydata.lobidata.yazibyk)
{
if(mydata.lobidata.yazibyk=="0")mf = mf-2;
if(mydata.lobidata.yazibyk=="1")mf = mf-1;
if(mydata.lobidata.yazibyk=="3")mf = mf+1;
if(mydata.lobidata.yazibyk=="4")mf = mf+2;
}
shtml+= ".FontK {font-size:"+mf+"px;}";
var bs = 32 - 8;
var mf = Math.ceil(8+bs * (wingenis - 240) / (7680 - 240));
shtml+= ".FontHG {font-size:"+mf+"px;}";
var bs = 32 - 20;
var mf = Math.ceil(8+bs * (wingenis - 240) / (7680 - 240));
if (mf>12)mf=12;
shtml+= ".FontML {font-size:"+mf+"px;}";
akben.find(".Mtr2519").css("left","180%");
if(batakIkiSatir)
{
akben.find(".BatakKartSatirD").css("display","block");
}
else
{
akben.find(".BatakKartSatirD").css("display","none");
}
if(wingenis<600)
{
akben.find(".Mtr2519").css("top","30px");
akben.find(".Mtr2519").css("left","17%");
akben.find(".Mtr2519").css("z-index","2");	
}	
else
{
akben.find(".Mtr2519").css("top","30px");
akben.find(".Mtr2519").css("left","17%");	
akben.find(".Mtr2519").css("z-index","2");	
}

var J = batakKartW;
shtml+= ".BatakJsKartWH {";
shtml+= "width:"+J+"px !important;height:"+batakKartH+"px !important;}";
shtml+= "#BatakOrtaKartlar .BatakJsKartWH {width:"+batakOrtaKartW+"px !important;height:"+batakOrtaKartH+"px !important;}";
var batakElYukseklik = batakKartH * (batakIkiSatir ? 2 : 1) + (batakIkiSatir ? 4 : 0);
shtml+= "#BatakAltKartDis {height:"+batakElYukseklik+"px !important;width:"+(batakIkiSatir ? "96%" : "92%")+";max-width:100%;margin:auto;text-align:center;}";
if (batakIkiSatir) shtml+= "#BatakAltKartKapla6 {margin-left:0 !important;}";
if(winyuksek<500)akben.find(".Mtr2519").css("top","40px");
shtml+= "#BatakAltKartDis .BatakKartKapla {margin-left: -"+(J/2.3)+"px;}";


var taktif = $(".tabAktif").find("#TabIDDiv").text();
pks=0;
if(taktif.indexOf("lobi")>-1)
{
var mddiv = $(mydata.pencere['lobi0']);
var pks = mddiv.find("#SalonMasaContainer").height()+mddiv.find("#SalonMesajContainer").height()+5;
}	
if(taktif.indexOf("masa")>-1 || taktif.indexOf("izle")>-1)
{
var mddiv = $(mydata.pencere[taktif]);
var pks = (mddiv.find("#MasaIcerikDiv").height()-125);
}	
if(taktif.indexOf("private")>-1 || taktif=="admin1" || taktif=="admin2")
{
var mddiv = $(mydata.pencere[taktif]);
var pks = mddiv.find("#OzelYaziTahtasi").height()+5;
}

shtml+= "#GulNesneDiv{max-height:"+pks+"px;z-index:9999;}";
shtml+= "#OkeyTasAlaniAl, .OkeyTaslar, #OkeyTasAlaniCek, .OkeyTasBoyutu {touch-action: none !important;}";
$("#OyunStyle").html(shtml);
if (aktifBatakMasa && akben.find('#BatakAltKartDis').length) {
    batakZoomEliTakip(akben);
    window.requestAnimationFrame(function () {
        batakZoomEliKontrol(akben, true);
    });
}

}
function anagiris()
{
if("undefined" === typeof mydata.gitip || null == mydata.gitip || mydata.gitip==="")mydata.gitip = 0;	
if(mydata.kull.indexOf(AHgSt)>-1)mydata.gitip = 1;
if("undefined" === typeof mydata.odaport || null == mydata.odaport || mydata.odaport==="" || mydata.odaport=="undefined")
{
odalistesi()
}
else
{
lobiyukle(mydata.odaport);	
}
}
function odalistesi(listeyiGoster)
{
data = "Komut=ODALISTESI";
veriall(data,function(J){return odaliste(J,listeyiGoster===true);});
$("#gecismodal").removeClass("show");
}
function odaliste(J,listeyiGoster)
{
try{	
if(J.x[0].k=="HATA")
{    
dialoguyari(J.x[0].s,"Hata",null) ; 
return false;    
}  
}
catch(e){}
mydata.odalar = J.param;	
	$("#gecismodal").removeClass("show");
if("undefined" !== typeof sdisconnect){sdisconnect();}
// Tek salon varsa ilk giriste listeyi acmadan mevcut giris akisini kullan.
if(!listeyiGoster && Array.isArray(mydata.odalar) && mydata.odalar.length===1){
    var tekSalon=mydata.odalar[0];
    var tekPort=tekSalon && tekSalon.port!=null ? String(tekSalon.port).trim() : '';
    if(/^[0-9]+$/.test(tekPort) && Number(tekPort)>0 && Number(tekPort)<=65535){
        $("#PencereOdaListesi").removeClass("show");
        mydata.odaport=tekPort;
        lobiyukle(tekPort);
        return;
    }
}
$("#PencereOdaListesi").find("#OdaListeDiv").html("");	
$(".tabButon#lobi0").click();				
$("#PencereOdaListesi").find("#icerik").html("L�tfen Oda Se�iniz");
var odlist = mydata.odalar;
var odbaslik = $("#IskeletTekilOdaBaslik").clone();	
odbaslik.removeAttr("id");
odbaslik.removeClass("Gizli");
odbaslik.find("#BaslikIcerik").html("Oyun Salonlar�");
$("#PencereOdaListesi").find("#OdaListeDiv").append(odbaslik);
$("#PencereOdaListesi").find("#OdaKullGirisButon").off("click");
$("#PencereOdaListesi").find("#OdaKullGirisButon").on("click",function()
{
var syf = location.pathname;
location.href = syf;	
});
for(var i=0;i<odlist.length;i++)
{
var oddiv= $("#IskeletTekilOda").clone();
oddiv.removeClass("Gizli");
oddiv.find("#OdaPort").html(odlist[i].port);
oddiv.attr("id","oda"+odlist[i].port);
oddiv.find("#OdaAd").html(odlist[i].isim);
oddiv.find("#OdaSayi").html(odlist[i].toplam);
oddiv.find("#OdaMax").html(odlist[i].maxkull);
oddiv.find("#OdaPuan").html(odlist[i].girispuan);
oddiv.off("click");
oddiv.on("click",function(){
var bpr = $(this).find("#OdaPort").html();
mydata.odaport = bpr;
lobiyukle(bpr);
});
$("#PencereOdaListesi").find("#OdaListeDiv").append(oddiv);	
}
$("#PencereOdaListesi").addClass("show");
}
function lobiyukle(aport)
{
mydata.odaport = aport;
try{
Object.keys(mydata.pencere).forEach(key => {
$(mydata.pencere[key]).remove(); 
});
Object.keys(mydata.tablar).forEach(key => {
$(mydata.tablar[key]).remove(); 
});
}
catch(e){};
mydata.pencere = [],
mydata.tablar = [],	
mydata.masadata = [],
mydata.masalard = [];
mydata.engelist = [];
mydata.frendlist = [];
if(mydata.kull.indexOf(AHgSt)>-1)mydata.gitip = 1;
var tabdiv = $("#IskeletTabButon").clone();
tabdiv.removeAttr("id");
tabdiv.removeClass("Gizli");
tabdiv.addClass("tabAktif");
tabdiv.addClass("tabButonOrtakNC");
tabdiv.find("#TabIDDiv").text("lobi*");
tabdiv.find("#TabBaslik").html("Lobi");
tabdiv.find("#TabKapatDiv").addClass("Gizli");
tabdiv.on("click",function(){
$("#AnaTabicerik > div").addClass("Gizli");
$(mydata.pencere["lobi0"]).removeClass("Gizli")
$('#AnaTablar > div').removeClass("tabAktif");
tabdiv.addClass("tabAktif");
tabdiv.removeClass("tabSiradanVeri");
tabdiv.removeClass("tabYeniVeri");
dizayn();
lobiscrl();
})
mydata.tablar["lobi0"]=tabdiv;
tabdiv.insertBefore($("#TabKlavuz0"));
var maindiv = $("#IskeletSalon").clone();
maindiv.removeClass("Gizli");
maindiv.removeAttr("id");
maindiv.find('#TemizleButonDiv').attr('style','width:25px;height:25px;background-image: url("' + baseUrlA+ 'res/oyun/icon_temizle.png?ver='+Mtrv97+'"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#IsmarlaButonDiv').attr('style','background-image: url("'+ baseUrlA+ window.AyarIsmarlaDef+'?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#GulButonDiv').attr('style','background-image: url("'+ baseUrlA+ window.AyarSmileyDef+'?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#GonderButonDiv').attr('style','background-image: url("' + baseUrlA+ 'res/oyun/icon_gonder.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find("#NickTabButonDiv").attr("style","background-image: url(" + baseUrlA+ "res/oyun/lobi_icon_nicktab.png?ver="+Mtrv97+"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;");
maindiv.find('#ResuploadDiv').attr('style','background-image: url("' + baseUrlA+ 'res/oyun/resupload.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find("#SalonNicklerSagButonDiv").attr("style","background-image: url(" + baseUrlA+ "res/oyun/lobi_icon_nicklersag.png?ver="+Mtrv97+"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;");
maindiv.find("#SalonNicklerSolButonDiv").attr("style","background-image: url(" + baseUrlA+ "res/oyun/lobi_icon_nicklersol.png?ver="+Mtrv97+"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;");
maindiv.find('#SalonFiltreSfrButonDiv').attr('style','float: right; margin-left: 2px; background-image: url("' + baseUrlA+ 'res/oyun/lobi_icon_filtretemizle.png?ver='+Mtrv97+'"); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;');
maindiv.find("#SalonFiltreInp").attr("placeholder","Kullan�c� Ara");
maindiv.find("#SalonYaziInp").attr("placeholder","Mesaj�n�z...");
maindiv.find("#SalonYaziInp").attr("maxlength","200");
maindiv.find('#SalonScrollKaydir').prop("checked",true);
maindiv.find('#SalonNickContainer #Yukleniyor').removeClass("Gizli");
maindiv.find('#SalonMasaContainer #Yukleniyor').removeClass("Gizli");
mtrMobilMasaAcButonu(maindiv);
var Lpress ='';
maindiv.find(".Mtr172").on("touchstart", function(e) {
var M = this;
Lpress = setTimeout(function(){
$(M).trigger("contextmenu");
var clientX = e.originalEvent.touches[0].clientX;
var clientY = e.originalEvent.touches[0].clientY;
SwMenu(clientX,clientY);	
},500);
});
maindiv.find(".Mtr172").on("touchend touchmove",function()
{
if(Lpress!==null){clearTimeout(Lpress);Lpress=null;};
});
var Bdiv = maindiv.find("#GulNesneDiv");
var sml=1;
Bdiv.html("");
var fragment = document.createDocumentFragment();
var salonInput = maindiv.find("#SalonYaziInp");
var iskeletIcon = $("#IskeletSmileyIcon");
$.each(window.AyarSmileyListe, function(index, item) {
    var idata = item[0]; 
    var mdiv = iskeletIcon.clone().removeAttr("id").removeClass("Gizli");
    mdiv.attr("title", idata);
    mdiv.addClass("MtrSmileyTikla");
    var mikon = mdiv.find('#IconImg');
    mikon.attr("alt", idata).addClass("MtrS-" + index);
    fragment.appendChild(mdiv[0]);
    sml++;
});
Bdiv[0].appendChild(fragment);
Bdiv.off("click", ".MtrSmileyTikla").on("click", ".MtrSmileyTikla", function() {
    var mevcutYazi = salonInput.val();
    var smileyKodu = $(this).attr("title");
    salonInput.val(mevcutYazi + smileyKodu);
});


maindiv.find("#IsmarlaNesneDiv").html('<div id="IsmarlaMenu" class="butonYesil butonText OrtaFont">Bilgiler</div><div style="clear: both;"></div>');
var sml=1;
$.each(window.AyarIsmarlaListe, function(index) 
{
var img = window.AyarIsmarlaListe[index][3];
var mdiv = 	$("#IskeletIsmarlaIcon").clone();
mdiv.removeClass("Gizli");
mdiv.removeAttr("id");
mdiv.find('#IconImg').attr("src",baseUrlA + img+"?ver="+Mtrv97);
mdiv.on("click",function()
{
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"USER"},{"prm":"ISMARLA"},{"prm":"0"},{"prm":index},{"prm":"lobi"}]}));	
});
maindiv.find("#IsmarlaNesneDiv").append(mdiv);
if(sml>4) {maindiv.find("#IsmarlaNesneDiv").append('<div style="clear: both;"></div>');sml=0;}
sml++;
});
maindiv.find("#IsmarlaButonDiv").on("click",function(event)
{
if(mydata.gitip == 1)
{
dialoguyari("Misafirken Ismarlama Yapamazs�n�z, L�tfen kay�t olunuz.","Hata",null);
return;	
}		
event.stopPropagation();  
maindiv.find("#IsmarlaNesneDiv").toggleClass("Gizli");
});
maindiv.find("#GulButonDiv").on("click",function(event)
{
event.stopPropagation();  
maindiv.find(".Mtr562").blur();
maindiv.find("#GulNesneDiv").toggleClass("Gizli"); 
  
});
maindiv.find("#SalonYaziInp").on("keydown",function(e)
{
if (e.key === 'Enter' || e.keyCode === 13)
{
e.preventDefault();
lmesaj(this.value);	
lgtik=0;
this.value = '';
return false;
}    
if(e.keyCode === 9) {
$("#NickTabButonDiv").click();
setTimeout(function(){$("#SalonYaziInp").focus();},10);
e.preventDefault();  
return false;
}    
});
maindiv.find("#GonderButonDiv, #GonderButonMobilDiv").on("click",function()
{
var msa = maindiv.find("#SalonYaziInp");
lmesaj(msa.val());
lgtik=0;
msa.val("");    
});
maindiv.find("#TemizleButonDiv").on("click",function()
{
dialogonay("Salon sohbet ge�mi�inizi temizlemek istedi�inize emin misiniz?","Onay Sorusu",function(){
lhtml = '<div class="RenkSohbetTemizlendi Yazilar OrtaFont">*** Salon sohbeti ge�mi�iniz temizlendi.</div>';
maindiv.find("#SalonYaziTahtasi").html(lhtml);
})    
});

maindiv.find("#ResuploadDiv").on("click",function()
{
if(strInt(mydata.lobidata.lgif) === 0 && (mydata.lobidata.yetkib & 33554432) === 0)
{
var hme = "Gif g�rme �zelli�iniz kapal�, g�nderebilmek i�in a�man�z gerekiyor.";	
dialoguyari(hme,"Hata",null);
$("#resvalue").html("<span style='color:red'><b>"+hme+"</b></span>");
$("#ressec").attr("disabled","disabled");
return;		
}	

if(mydata.lobidata.rgl=="0")
{
var hme = "Bu �zellik Kapal�.";	
dialoguyari(hme,"Hata",null);
$("#resvalue").html("<span style='color:red'><b>"+hme+"</b></span>");
$("#ressec").attr("disabled","disabled");
return;	
}	
if(mydata.lobidata.rgl=="1" && mydata.lobidata.yetkis == "0" && mydata.lobidata.prem == "0")
{
var hme = "Bu �zelli�i sadece Gold yada Yetkili kullanabilir.";	
dialoguyari(hme,"Hata",null);
$("#resvalue").html("<span style='color:red'><b>"+hme+"</b></span>");
$("#ressec").attr("disabled","disabled");
return;	
}	
if(mydata.lobidata.rgl=="2" && mydata.lobidata.yetkis == "0")
{
var hme = "Bu �zelli�i Yetkili kullanabilir.";		
dialoguyari(hme,"Hata",null);
$("#resvalue").html("<span style='color:red'><b>"+hme+"</b></span>");
$("#ressec").attr("disabled","disabled");
return;	
}	
if(strInt(mydata.lobidata.rgp)>strInt(mydata.lobidata.puan))
{
var hme = "Bu �zelli�i kullanabilmek i�in en az "+mydata.lobidata.rgp+" puan olmal�.";		
dialoguyari(hme,"Hata",null);
$("#resvalue").html("<span style='color:red'><b>"+hme+"</b></span>");
$("#ressec").attr("disabled","disabled");
return;	
}
$("#ressec").removeAttr("disabled");	
ResGonder("lobi","0");	

});
maindiv.find("#SalonListeAramaButonDis").on("click",function()
{
$("#PencereAna #SalonSagAna #SalonNickler").removeClass("Myfrend");		
if(maindiv.find("#SalonFiltreAlani").hasClass("Gizli"))
{
$("#SalonListeButonAlani .btn" ).removeClass("aktif");
$(this).addClass("aktif");		
maindiv.find("#SalonFiltreAlani").removeClass("Gizli");
maindiv.find("#SalonNickContainer").height((maindiv.find("#SalonNickContainer").height() - maindiv.find("#SalonFiltreAlani").height())+"px");
}
else
{
$("#SalonListeButonAlani .btn" ).removeClass("aktif");
$("#SalonListeRumuzlarButonDis").addClass("aktif");
maindiv.find("#SalonFiltreAlani").addClass("Gizli");	
dizayn();
}
});
maindiv.find("#SalonMasaYeniButonDiv").on("click",function()
{
if(mydata.gitip == 1)
{
dialoguyari("Misafirken masa a�amazs�n�z, L�tfen kay�t olunuz.","Hata",null);
return;	
}	
$("#yenimasamodal").addClass("show");
$("#tavlamasaac #tvlUndo").prop("checked",false);
masaAcSekmeleriniAyarla();

var bdivB = $("#yenimasamodal").find("#batakmasaac");
batakEsSecenek57(bdivB,"DlgBatakInpEsli","#DlgBatakInpSohbetAcik",false);	
$("#yenimasamodal").find("#DlgButonKapat,#DlgButonIptal").off("click");
$("#yenimasamodal").find("#DlgButonKapat,#DlgButonIptal").on("click",function(){$("#yenimasamodal").removeClass("show");});	
bdivB.find("#DlgBatakSlctKacEl").val("0");
bdivB.find("#DlgBatakInpSohbetAcik").prop("checked",true);
bdivB.find("#DlgBatakInpIzlAcik").prop("checked",true);
bdivB.find("#DlgBatakInpSifreliMasa").prop("checked",false);
bdivB.find("#DlgBatakInpOzelMasa").prop("checked",false);
bdivB.find("#DlgOkeyInpRakipsizMasa").prop("checked",false);
if(mydata.lobidata.jb == "0"){
bdivB.find("#DlgOkeyInpRakipsizMasa").closest("label").nextAll("hr").first().addClass("Gizli");
bdivB.find("#DlgOkeyInpRakipsizMasa").closest("label").addClass("Gizli");
}
else
{
bdivB.find("#DlgOkeyInpRakipsizMasa").closest("label").nextAll("hr").first().removeClass("Gizli");
bdivB.find("#DlgOkeyInpRakipsizMasa").closest("label").removeClass("Gizli");	
}
bdivB.find(".duealert").remove();
bdivB.find("#DlgBatakSlctDuello").removeAttr("disabled");
if(mydata.lobidata.duedrm == "0")
{
bdivB.find("#DlgBatakSlctDuello").attr("disabled","disabled");
bdivB.find("#DlgBatakSlctDuello").after('<div style="color: red;" class="FontK duealert">D�ello sistemi kapal�d�r..</div>');
}
if(mydata.lobidata.duedrm == "1" && strInt(mydata.lobidata.yetkis) < 1 && strInt(mydata.lobidata.prem)< 1)
{
bdivB.find("#DlgBatakSlctDuello").attr("disabled","disabled");
bdivB.find("#DlgBatakSlctDuello").after('<div style="color: red;" class="FontK duealert">Sadece Gold & Yetkililer i�indir.</div>');
}
bdivB.find("#Yanac").addClass("Gizli");	
bdivB.find("#DlgBatakSlctDuello").val('0');
bdivB.find("#DlgBatakSlctBatakTipi").val('0');
bdivB.find("#Yanac").addClass("Gizli");	
bdivB.find("#DlgBatakSlctBatakTipi").off("change");
bdivB.find("#DlgBatakSlctBatakTipi").on("change",function(){
if($(this).val() == "2"){
bdivB.find("#Yanac").removeClass("Gizli");
}	
else{
bdivB.find("#Yanac").addClass("Gizli");	
}
});
bdivB.find("#DlgBatakInpOzelMasa").off("change");
bdivB.find("#DlgBatakInpOzelMasa").on("change",function()
{
var secti = $(this).prop("checked");    
if(mydata.lobidata.yetkis=="0" && mydata.lobidata.prem=="0")
{
dialoguyari("�zel Masa A�mak i�in Gold yada Yetkili olman�z Gerekiyor","Uyar�",null);
$(this).prop("checked",false);
return false;	
}	    
});
var sifreliB = bdivB.find("#DlgBatakInpSifreliMasa");
sifreliB.off("change");
sifreliB.on("change",function(){
var secti = $(this).prop("checked");
if(mydata.lobidata.yetkis=="0" && mydata.lobidata.prem=="0")
{
dialoguyari("�ifreli Masa A�mak i�in Gold yada Yetkili olman�z Gerekiyor","Uyar�",null);
$(this).prop("checked",false);
return false;	
}	
if(secti == true)
{
console.log(secti);
bdivB.find("#DlgBatakInpSifre").removeAttr("disabled");    
}
else
{
bdivB.find("#DlgBatakInpSifre").attr("disabled","disabled");        
}
});	
bdivB.find("#DlgOkeyInpRakipsizMasa").off("change");
bdivB.find("#DlgOkeyInpRakipsizMasa").on("change",function()
{
var secti = $(this).prop("checked");    
if(secti == true)
{
bdivB.find("#DlgBatakSlctDuello").val('0');
bdivB.find("#DlgBatakSlctDuello").after('<div style="color: red;" class="FontK duealert">Rakipsiz Masalarda D�ello Oynanamaz.</div>');
bdivB.find("#DlgBatakSlctDuello").attr("disabled","disabled"); 
}
else
{
bdivB.find("#DlgBatakSlctDuello").removeAttr("disabled");
bdivB.find(".duealert").remove(); 
}
});

var bdiv = $("#yenimasamodal").find("#okeymasaac");
bdiv.addClass("show");
bdiv.find("#DlgOkeySlctKacEl").val("0");
bdiv.find("#DlgOkeySlctHiz").val("0");
bdiv.find("#DlgOkeyInpOzelMasa").prop("checked",false);
bdiv.find("#DlgOkeyInpRakipsizMasa").prop("checked",false);
if(mydata.lobidata.jo == "0"){
bdiv.find("#DlgOkeyInpRakipsizMasa").closest("label").nextAll("hr").first().addClass("Gizli");
bdiv.find("#DlgOkeyInpRakipsizMasa").closest("label").addClass("Gizli");
}
else
{
bdiv.find("#DlgOkeyInpRakipsizMasa").closest("label").nextAll("hr").first().removeClass("Gizli");
bdiv.find("#DlgOkeyInpRakipsizMasa").closest("label").removeClass("Gizli");	
}

bdiv.find("#DlgOkeyInpEsli").prop("checked",false);
bdiv.find("#DlgOkeyInpGostergeli").prop("checked",true);
bdiv.find("#DlgOkeyInpSohbetAcik").prop("checked",true);
bdiv.find("#DlgOkeyInpIzlAcik").prop("checked",true);
bdiv.find("#DlgOkeyInpSifreliMasa").prop("checked",false);
bdiv.find("#DlgOkeyInpRenkli").prop("checked",true);
bdiv.find("#DlgOkeyInpSifre").val('');
bdiv.find("#DlgOkeyInpSifre").attr("disabled","disabled");  
bdiv.find(".duealert").remove();
bdiv.find("#DlgOkeySlctDuello").removeAttr("disabled");
if(mydata.lobidata.duedrm == "0")
{
bdiv.find("#DlgOkeySlctDuello").attr("disabled","disabled");
bdiv.find("#DlgOkeySlctDuello").after('<div style="color: red;" class="FontK duealert">D�ello sistemi kapal�d�r..</div>');
}
if(mydata.lobidata.duedrm == "1" && strInt(mydata.lobidata.yetkis) < 1 && strInt(mydata.lobidata.prem)< 1)
{
bdiv.find("#DlgOkeySlctDuello").attr("disabled","disabled");
bdiv.find("#DlgOkeySlctDuello").after('<div style="color: red;" class="FontK duealert">Sadece Gold & Yetkililer i�indir.</div>');
}

bdiv.find("#DlgOkeySlctDuello").val('0');
bdiv.find("#DlgButonKapat,#DlgButonIptal").off("click");
bdiv.find("#DlgButonKapat,#DlgButonIptal").on("click",function(){bdiv.removeClass("show");});
bdiv.find("#DlgOkeyInpOzelMasa").off("change");
bdiv.find("#DlgOkeyInpOzelMasa").on("change",function()
{
var secti = $(this).prop("checked");    
if(mydata.lobidata.yetkis=="0" && mydata.lobidata.prem=="0")
{
dialoguyari("�ifreli Masa A�mak i�in Gold yada Yetkili olman�z Gerekiyor","Uyar�",null);
$(this).prop("checked",false);
return false;	
}	    
});
var sifreli = bdiv.find("#DlgOkeyInpSifreliMasa");
sifreli.off("change");
sifreli.on("change",function(){
var secti = $(this).prop("checked");    
if(mydata.lobidata.yetkis=="0" && mydata.lobidata.prem=="0")
{
dialoguyari("�ifreli Masa A�mak i�in Gold yada Yetkili olman�z Gerekiyor","Uyar�",null);
$(this).prop("checked",false);
return false;	
}	
if(secti == true)
{
bdiv.find("#DlgOkeyInpSifre").removeAttr("disabled");    
}
else
{
bdiv.find("#DlgOkeyInpSifre").attr("disabled","disabled");        
}
});

bdiv.find("#DlgOkeyInpRakipsizMasa").off("change");
bdiv.find("#DlgOkeyInpRakipsizMasa").on("change",function()
{
var secti = $(this).prop("checked");    
if(secti == true)
{
bdiv.find("#DlgOkeySlctDuello").val('0');
bdiv.find("#DlgOkeySlctDuello").after('<div style="color: red;" class="FontK duealert">Rakipsiz Masalarda D�ello Oynanamaz.</div>');
bdiv.find("#DlgOkeySlctDuello").attr("disabled","disabled"); 
}
else
{
bdiv.find("#DlgOkeySlctDuello").removeAttr("disabled");
bdiv.find(".duealert").remove(); 
}
});


$("#yenimasamodal").find("#DlgButonTamam").off("click");
$("#yenimasamodal").find("#DlgButonTamam").on("click",function(){


var aktift = $("#yenimasamodal").find(".tab-content.active");
var aktifid = aktift.attr("id");
if ((aktifid === "okeymasaac" && !lobiOyunIzinli('OKY')) ||
    (aktifid === "batakmasaac" && !lobiOyunIzinli('BTK')) ||
    (aktifid === "yuzbirmasaac" && !lobiOyunIzinli('101'))) {
    dialoguyari("Bu lobide se�ilen oyun t�r� kapal�d�r.", "Uyar�", null);
    return;
}
if(aktifid==="tavlamasaac"){if(lobiOyunIzinli("TAV")&&window.MtrTavla)window.MtrTavla.create();}
else if(aktifid==="pistimasaac"){if(lobiOyunIzinli('PST')&&window.MtrPisti)window.MtrPisti.create();}
else if(aktifid=="yuzbirmasaac")
{
if(lobiOyunIzinli("101") && window.Mtr101)window.Mtr101.create();
}
else if(aktifid=="okeymasaac")
{
var puan = bdiv.find("#DlgOkeySlctKacEl").val();
true == bdiv.find("#DlgOkeyInpEsli").prop("checked") ? esli=1 : esli = 0;
true == bdiv.find("#DlgOkeyInpRenkli").prop("checked") ? renkli=1 : renkli = 0;
true == bdiv.find("#DlgOkeyInpGostergeli").prop("checked") ? gost=1 : gost = 0;
true == bdiv.find("#DlgOkeyInpSohbetAcik").prop("checked") ? shbt=1 : shbt = 0;
true == bdiv.find("#DlgOkeyInpIzlAcik").prop("checked") ? izle=1 : izle = 0;
true == bdiv.find("#DlgOkeyInpOzelMasa").prop("checked") ? ozel=1 : ozel = 0;
true == bdiv.find("#DlgOkeyInpRakipsizMasa").prop("checked") ? rkbs=1 : rkbs = 0;
var sifre = bdiv.find("#DlgOkeyInpSifre").val();
var duello = bdiv.find("#DlgOkeySlctDuello").val();
var bots = bdiv.find("#DlgOkeySlctBotSayi").val();
var mhiz = bdiv.find("#DlgOkeySlctHiz").val();
if(sifreli.prop('checked') && sifre.length<4)
{
dialoguyari("�ifre en az 4 hane olmal�","Uyar�",null) ;    
return;    
}
if(!sifreli.prop('checked'))sifre="0";
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"OKEY"},{"prm":"MASAAC"},{"prm":puan},{"prm":esli},{"prm":renkli},{"prm":gost},{"prm":shbt},{"prm":izle},{"prm":bots},{"prm":ozel},{"prm":sifre},{"prm":"0"},{"prm":duello},{"prm":mhiz},{"prm":rkbs}]}));    
}
else if(aktifid=="batakmasaac")
{
var puan = bdivB.find("#DlgBatakSlctKacEl").val();
true == bdivB.find("#DlgBatakInpSohbetAcik").prop("checked") ? shbt=1 : shbt = 0;
true == bdivB.find("#DlgBatakInpIzlAcik").prop("checked") ? izle=1 : izle = 0;
true == bdivB.find("#DlgBatakInpOzelMasa").prop("checked") ? ozel=1 : ozel = 0;
true == bdivB.find("#DlgOkeyInpRakipsizMasa").prop("checked") ? rkbs=1 : rkbs = 0;
var sifre = bdivB.find("#DlgBatakInpSifre").val();
var duello = bdivB.find("#DlgBatakSlctDuello").val();
var bots = bdivB.find("#DlgBatakSlctBotSayi").val();
var mtipi = bdivB.find("#DlgBatakSlctBatakTipi").val();
var mhizi = bdivB.find("#DlgBatakSlctHiz").val();
var myan = bdivB.find("#DlgBatakSlctBatakYan").val();
//myan="0";
var esli = bdivB.find("#DlgBatakInpEsli").prop("checked")?"1":"0";
if(sifreliB.prop('checked') && sifre.length<4)
{
dialoguyari("�ifre en az 4 hane olmal�","Uyar�",null) ;    
return;    
}

if(!sifreliB.prop('checked'))sifre="0";
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"BATAK"},{"prm":"MASAAC"},{"prm":puan},{"prm":shbt},{"prm":izle},{"prm":bots},{"prm":ozel},{"prm":sifre},{"prm":mtipi},{"prm":duello},{"prm":esli},{"prm":mhizi},{"prm":rkbs},{"prm":myan}]})); 
}

$("#yenimasamodal").removeClass("show");


});
});
var since=0;
mydata.pencere["lobi0"] = maindiv;
$("#AnaTabicerik").html(maindiv);
odabaglan(); 
}
function odabaglan()
{
$("#gecismodal").addClass("show");	
$("#gecismodal").find("#icerik").text("Oyuna Ba�lan�l�yor...");	
soket();    
}
function masabatakyukle(J,P)
{
var M = {};
M = J;
M.girdi = 0;
M.userdiv = [];
M.users = [];
M.taslars = [];
M.op = null;
M.acilan = "";
M.okey ="";
mydata.masa = J.no;
mydata.taslars = [];
var tabdiv = $("#IskeletTabButon").clone();
tabdiv.removeAttr("id");
tabdiv.removeClass("Gizli");
tabdiv.addClass("tabButonOrtakNC");
tabdiv.find("#TabIDDiv").text("masa"+J.no);
if(P==1)tabdiv.find("#TabBaslik").html("Masa");
if(P==0)tabdiv.find("#TabBaslik").html("�zle("+M.no+")");
tabdiv.find("#TabBaslik").on("click",function(){
$("#AnaTabicerik > div").addClass("Gizli");
$(mydata.pencere["masa"+M.no]).removeClass("Gizli")
$('#AnaTablar > div').removeClass("tabAktif");
tabdiv.addClass("tabAktif");
tabdiv.removeClass("tabSiradanVeri");
tabdiv.removeClass("tabYeniVeri");
if($("body").hasClass("WH500")) $("#PencereAna").addClass("MasaGorunur");
dizayn();
masascrl(M.no);
});
tabdiv.find("#TabKapatDiv").on("click",function()
{
var tabismi =$(this).closest(".tabButon").find("#TabBaslik").html();
if(tabismi.indexOf("Masa")>-1)
{
var masa = mydata.masalar.find(s => strInt(s.no) == strInt(M.no));
if(!masa)return;
var rbsay = 0;
var osay = 0;
for(var i=1;i<5;i++)
{
if(masa["nm"+i] == "3")rbsay++;
if(masa["nm"+i] == "1")osay++;
}	
var vmsg = "Masadan Kalkmak istedi�inize emin misiniz?";	
if(String(masa.turnuva)==="1")
{	
dialoguyari("Turnuva Masas�ndas�n�z ��kamazs�n�z.","Uyar�",null);
return;
}
//vmsg = "Turnuva masas\xfdndan ayr\xfdl\xfdrsan\xfdz yeriniz 60 saniye korunacak. Bu s\xfcrede yaln\xfdz siz yeniden oturabilirsiniz. D\xf6nmezseniz eleneceksiniz. Masadan ayr\xfdlmak istiyor musunuz?";
else if(strInt(masa.drm) != 0 && osay>1)vmsg = "E�er masadan kalkarsan�z ve Yerinize <b>JOKER</b> oyuncu gelecek, e�er kaydeberse puan sizden d��ecektir. <br>Masadan ayr�lmak istiyor musunuz?";
//if(M.drm!=0 && M.due!="0")vmsg = "E�er masadan kalkarsan�z ve Yerinize <b>JOKER</b> oyuncu gelecek, e�er kaydeberse puan sizden d��ecektir.<br> Masadan ayr�lmak istiyor musunuz?";
dialogonay(vmsg,"Onay Sorusu",function(){
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"MASA"},{"prm":"KALK"},{"prm":M.no}]}));    
if(tabdiv.hasClass("tabAktif"))mydata.tablar["lobi0"].trigger("click");
mydata.taslars = [];
if(mydata.pencere["masa"+M.no] && mydata.pencere["masa"+M.no][0]?.mtrSesIptal) mydata.pencere["masa"+M.no][0].mtrSesIptal();
$(mydata.pencere["masa"+M.no]).remove();
$(tabdiv).remove();
delete mydata.tablar["masa"+M.no];
delete mydata.pencere[M.no];
if("undefined" !== typeof mydata.masadata){
try{mydata.masadata[M.no].maser.stop();}catch(e){}
delete mydata.masadata[M.no];
}
})
}
else
{
dialogonay("�zledi�iniz "+M.no+" numaral� masadan kalkmak istedi�inize emin misiniz?","Onay Sorusu",function(){	
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"MASA"},{"prm":"IZLEKALK"},{"prm":M.no}]}));
if(tabdiv.hasClass("tabAktif"))mydata.tablar["lobi0"].trigger("click");
mydata.taslars = [];
if(mydata.pencere["masa"+M.no] && mydata.pencere["masa"+M.no][0]?.mtrSesIptal) mydata.pencere["masa"+M.no][0].mtrSesIptal();
$(mydata.pencere["masa"+M.no]).remove();
$(tabdiv).remove();
delete mydata.tablar["masa"+M.no];
delete mydata.pencere["masa"+M.no];
if("undefined" !== typeof mydata.masadata){
try{mydata.masadata[M.no].maser.stop();}catch(e){}
delete mydata.masadata[M.no];
}
})
}
});
mydata.tablar["masa"+M.no]=tabdiv;
if(P==1)tabdiv.insertAfter($( "#TabKlavuz1" ));
if(P==0)tabdiv.insertBefore($( "#TabKlavuz2" ));
var maindiv = $("#IskeletMasaBatak").clone();
maindiv.removeClass("Gizli");
maindiv.addClass("Tab");
maindiv.attr("id","masa"+M.no);
maindiv.find("div#MasaButonBotEksi").addClass("Gizli");
maindiv.find("#MasaNickAlt").addClass("Gizli");
maindiv.find("#MasaNickDiv").addClass("Gizli");
maindiv.find(".MasaNickOrtak").addClass("Mtr6523");
maindiv.find('img#MasaResimImg').attr("src",baseUrlA + "res/avatarsaydam.png?ver="+Mtrv97+"");
maindiv.find('#TemizleButonDiv').attr('style','background-image: url("' + baseUrlA + 'res/oyun/icon_temizle.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#IsmarlaButonDiv').attr('style','background-image: url("' + baseUrlA + window.AyarIsmarlaDef+'?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#GulButonDiv').attr('style','background-image: url("' + baseUrlA + window.AyarSmileyDef+'?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#GonderButonDiv').attr('style','background-image: url("' + baseUrlA+ 'res/oyun/icon_gonder.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#ResuploadDiv').attr('style','background-image: url("' + baseUrlA+ 'res/oyun/resupload.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find("#MasaOkeyYaziInp").attr("placeholder","Mesaj�n�z...");
maindiv.find("#MasaOkeyYaziInp").attr("maxlength","200");
sesButonuEkle(maindiv, M.no, "masa");
mydata.pencere["masa"+M.no] = maindiv;
$("#AnaTabicerik").append(maindiv);
mydata.tablar["masa"+M.no].find("#TabBaslik").trigger("click");
mydata.masadata[M.no] = M;
}
function lobiOyunIzinli(tip) {
    var otip = String((mydata && mydata.lobidata && mydata.lobidata.otip) || 'OKY,BTK').toUpperCase();
    return otip.split(',').map(function(x){ return x.trim(); }).indexOf(tip) !== -1;
}
function lobiCokluOyun() {
    return ['OKY','BTK','101','PST','TAV'].filter(lobiOyunIzinli).length > 1;
}

// V47: Use the ORIGINAL lobby button; no second button or resize handler.
function mtrMobilMasaAcButonu(root){
    root = $(root);
    root.find('#SalonMasaYeniButonDivMobil').remove();
    var asil = root.find('#SalonMasaYeniButonDiv').first();
    if(!asil.length) return;
    asil.addClass('mtr-mobile-plus').attr('aria-label','Masa Ac');
    if(!document.getElementById('mtrMobilMasaAcV47')){
        var style = document.createElement('style');
        style.id = 'mtrMobilMasaAcV47';
        style.textContent = "body.IlkMobil #SalonUstMenu #SalonMasaYeniButonDiv.mtr-mobile-plus{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 34px!important;width:34px!important;min-width:34px!important;max-width:34px!important;height:34px!important;min-height:34px!important;box-sizing:border-box!important;padding:0!important;float:none!important;font-size:0!important;line-height:0!important;white-space:nowrap!important;}body.IlkMobil #SalonUstMenu #SalonMasaYeniButonDiv.mtr-mobile-plus > *{display:none!important;}body.IlkMobil #SalonUstMenu #SalonMasaYeniButonDiv.mtr-mobile-plus::before{content:\"+\"!important;display:block!important;position:static!important;float:none!important;margin:0!important;padding:0!important;color:#fff!important;font:700 27px/1 Arial,sans-serif!important;opacity:1!important;visibility:visible!important;transform:none!important;pointer-events:none!important;}body.WH500 #SalonUstMenu #SalonMasaYeniButonDiv.mtr-mobile-plus{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 34px!important;width:34px!important;min-width:34px!important;max-width:34px!important;height:34px!important;min-height:34px!important;box-sizing:border-box!important;padding:0!important;float:none!important;font-size:0!important;line-height:0!important;white-space:nowrap!important;}body.WH500 #SalonUstMenu #SalonMasaYeniButonDiv.mtr-mobile-plus > *{display:none!important;}body.WH500 #SalonUstMenu #SalonMasaYeniButonDiv.mtr-mobile-plus::before{content:\"+\"!important;display:block!important;position:static!important;float:none!important;margin:0!important;padding:0!important;color:#fff!important;font:700 27px/1 Arial,sans-serif!important;opacity:1!important;visibility:visible!important;transform:none!important;pointer-events:none!important;}@media (max-width:700px), (max-height:499px), (pointer:coarse){body #SalonUstMenu #SalonMasaYeniButonDiv.mtr-mobile-plus{display:inline-flex!important;align-items:center!important;justify-content:center!important;flex:0 0 34px!important;width:34px!important;min-width:34px!important;max-width:34px!important;height:34px!important;min-height:34px!important;box-sizing:border-box!important;padding:0!important;float:none!important;font-size:0!important;line-height:0!important;white-space:nowrap!important;}body #SalonUstMenu #SalonMasaYeniButonDiv.mtr-mobile-plus > *{display:none!important;}body #SalonUstMenu #SalonMasaYeniButonDiv.mtr-mobile-plus::before{content:\"+\"!important;display:block!important;position:static!important;float:none!important;margin:0!important;padding:0!important;color:#fff!important;font:700 27px/1 Arial,sans-serif!important;opacity:1!important;visibility:visible!important;transform:none!important;pointer-events:none!important;}}";
        document.head.appendChild(style);
    }
}
function masaAcSekmeleriniAyarla() {
    var modal = $('#yenimasamodal');
    var okeyAcik = lobiOyunIzinli('OKY');
    var batakAcik = lobiOyunIzinli('BTK');
    var yuzAcik = lobiOyunIzinli('101');
    var pistiAcik = lobiOyunIzinli('PST');
    var tavlaAcik = lobiOyunIzinli('TAV');
    var coklu = lobiCokluOyun();
    modal.find('.masa-tabs').toggle(coklu);
    modal.find('.masa-tab').each(function(){
        var hedef = $(this).attr('data-tab');
        if (hedef === 'okeymasaac') $(this).toggle(okeyAcik);
        else if (hedef === 'batakmasaac') $(this).toggle(batakAcik);
        else if (hedef === 'yuzbirmasaac') $(this).toggle(yuzAcik);
        else if (hedef === 'pistimasaac') $(this).toggle(pistiAcik);
        else if (hedef === 'tavlamasaac') $(this).toggle(tavlaAcik);
        else $(this).toggle(coklu);
    });
    var aktif = modal.find('.masa-tab.active').attr('data-tab');
    var izinliSekmeler = [okeyAcik?'okeymasaac':'',batakAcik?'batakmasaac':'',yuzAcik?'yuzbirmasaac':'',pistiAcik?'pistimasaac':'',tavlaAcik?'tavlamasaac':''].filter(Boolean);
    if(izinliSekmeler.indexOf(aktif)<0) aktif=izinliSekmeler[0]||'';
    modal.find('.masa-tab').removeClass('active');
    modal.find('.tab-content').removeClass('active');
    if (aktif) {
        modal.find('.masa-tab[data-tab="' + aktif + '"]').addClass('active');
        modal.find('#' + aktif).addClass('active');
    }
    var filtre = $('#SalonMasaOyunFiltre');
    if (filtre.length) {
        if (!coklu) filtre.val('ALL');
        filtre.find('option[value=101]').toggle(yuzAcik);
        filtre.find('option[value=PST]').toggle(pistiAcik);
        filtre.find('option[value=TAV]').toggle(tavlaAcik);
        if(filtre.val()==='TAV'&&!tavlaAcik)filtre.val('ALL');
        if(filtre.val()==='PST'&&!pistiAcik)filtre.val('ALL');
        filtre.toggle(coklu);
    }
    masaTipiFiltresiYenile();
}
function masaTipi(M) {
    if (!M) return 'OKY';
    if (M.otipi === 'BTK' || M.otipi === 'OKY') return M.otipi;
    var no = M.no;
    var list = (typeof mydata !== 'undefined' && mydata.masalar) || [];
    var eski = list.find(function(x){return String(x.no) === String(no);});
    if (eski && (eski.otipi === 'BTK' || eski.otipi === 'OKY')) return eski.otipi;
    if (M.mtipi !== undefined && M.mtipi !== null) return 'BTK';
    return 'OKY';
}
function masaTipi(M) {
    if (!M) return 'OKY';
    if (M.otipi === 'BTK' || M.otipi === 'OKY') return M.otipi;
    var no = M.no;
    var list = (typeof mydata !== 'undefined' && mydata.masalar) || [];
    var eski = list.find(function(x){return String(x.no) === String(no);});
    if (eski && (eski.otipi === 'BTK' || eski.otipi === 'OKY')) return eski.otipi;
    if (M.mtipi !== undefined && M.mtipi !== null) return 'BTK';
    return 'OKY';
}
/* METAREN MASA ROZETLERI - UI only; mevcut WS/oyun komutlari degismez. */
var masaRozetAktifFiltre = 'ALL';
/* METAREN PRO MASA KARTI V3: ikonlar tamamen inline SVG, harici dosya gerekmez. */
function masaRozetSembol(tur, mini) {
    var paths = {
        '101': '<rect x="5" y="5" width="54" height="54" rx="7" fill="#fff5da" stroke="#e4ba72" stroke-width="2"/><text x="32" y="36" text-anchor="middle" font-family="Arial,sans-serif" font-size="25" font-weight="900" fill="#185c9f">101</text><circle cx="32" cy="45" r="3" fill="#185c9f"/>',
        OKY: '<rect x="7" y="6" width="35" height="46" rx="5" transform="rotate(-12 24 29)" fill="#bde5e0" stroke="#527e86" stroke-width="2"/><rect x="17" y="6" width="36" height="47" rx="5" fill="#fff4d9" stroke="#f1c77e" stroke-width="2.3"/><rect x="21" y="10" width="28" height="39" rx="3" fill="#ffffff" stroke="#e0d1a8" stroke-width=".8"/><text x="35" y="41" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="37" fill="#d8333d">7</text><circle cx="35" cy="45" r="1.8" fill="#ce3947"/><path d="M49 2l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#ffe09c"/>',
        BTK: '<rect x="7" y="8" width="40" height="47" rx="5.5" transform="rotate(-11 27 31)" fill="#b390dc" stroke="#ead4ff" stroke-width="2"/><rect x="15" y="5" width="43" height="51" rx="6" fill="#fff8ec" stroke="#f3ce84" stroke-width="2.5"/><rect x="18" y="8" width="37" height="45" rx="4" fill="#fffdfa"/><path d="M36.5 13C33.2 19.7 22 27.3 22 36.8c0 5.7 4.1 9.2 8.4 9.2 2.6 0 4.6-1 6.1-3.6 1.5 2.6 3.5 3.6 6.1 3.6 4.3 0 8.4-3.5 8.4-9.2 0-9.5-11.2-17.1-14.5-23.8z" fill="#10121c"/><path d="M34.2 42h4.6v8H44v3.3H29v-3.3h5.2z" fill="#10121c"/><path d="M22 11h5" stroke="#d8374e" stroke-width="2" stroke-linecap="round"/><path d="M46 48h4" stroke="#d8374e" stroke-width="2" stroke-linecap="round"/>',
        FAST: '<path d="M9 47a24 24 0 0 1 42-26" fill="none" stroke="#65dcff" stroke-width="6" stroke-linecap="round"/><path d="M12 29l-4-3M20 17l-2-5M34 12V6M45 18l5-4" stroke="#c5f5ff" stroke-width="3.6" stroke-linecap="round"/><path d="M37 7 20 35h14l-9 24 30-36H40l5-16z" fill="#ffdb61" stroke="#e76b25" stroke-width="2"/>',
        SLOW: '<circle cx="33" cy="30" r="23" fill="#11384f" stroke="#8addff" stroke-width="3.3"/><circle cx="33" cy="30" r="18" fill="none" stroke="#396c85" stroke-width="1.6"/><path d="M33 18v13l8 5" fill="none" stroke="#fff9de" stroke-linecap="round" stroke-width="4"/><circle cx="33" cy="30" r="2.5" fill="#ffe8a5"/>',
        DUEL: '<path d="M32 4 54 14v21c0 12-11 20-22 25C21 55 10 47 10 35V14z" fill="#a92c3b" stroke="#eeb765" stroke-width="3.3"/><path d="M18 19l25 27m3-27L21 46" stroke="#fff3ca" stroke-width="5" stroke-linecap="round"/><path d="M15 17l9 8m-6-8-3 6m34-6-9 8m6-8 3 6" stroke="#ffc96e" stroke-width="3" stroke-linecap="round"/>'
    };
    return '<svg class="masa-rozet-svg'+(mini ? ' masa-rozet-svg-mini' : '')+'" viewBox="0 0 64 64" aria-hidden="true" focusable="false">'+(tur==='TAV'?'<rect x="7" y="7" width="50" height="50" rx="8" fill="#ead6ae"/><path d="M32 8v48" stroke="#754728" stroke-width="4"/><circle cx="20" cy="20" r="5" fill="#805537"/><circle cx="44" cy="44" r="5" fill="#805537"/>':(paths[tur === 'PST' ? 'BTK' : tur] || ''))+'</svg>';
}
function masaRozetKartUygula(kart, masa, tip) {
    var hiz = String(masa.speed || '0');
    var duello = masa.due !== undefined && String(masa.due) !== '0' && String(masa.due) !== '';
    var batak = tip === 'BTK';
    var ad = tip === 'TAV' ? 'TAVLA' : tip === 'PST' ? 'P\u0130\u015eT\u0130' : tip === '101' ? '101' : batak ? 'BATAK' : 'OKEY';
    var turAd = batak ? 'KART OYUNU' : 'TA� OYUNU';
    kart.addClass('rozet-ui pro-masa-v3')
        .attr('data-masa-speed', hiz)
        .attr('data-masa-duello', duello ? '1' : '0')
        .attr('data-oyun-tipi', tip)
        .attr('data-masa-durum', String(masa.drm || '0'));
    var html = '<div class="masa-rozet-ana '+(tip === 'TAV' ? 'masa-ana-tavla' : tip === 'PST' ? 'masa-ana-pisti' : tip === '101' ? 'masa-ana-101' : batak ? 'masa-ana-batak' : 'masa-ana-okey')+'" title="'+ad+'">' +
        '<span class="masa-ana-simge">'+masaRozetSembol(tip,false)+'</span>'+
        '<span class="masa-ana-metin"><strong>'+ad+'</strong></span>'+
        '<span class="masa-ana-isik" aria-hidden="true"></span></div>';
    var mod = '';
    if (duello) mod += '<span class="masa-mod masa-mod-duello" title="D�ello masas�">'+masaRozetSembol('DUEL',true)+'D�ELLO</span>';
    if (hiz === '2') mod += '<span class="masa-mod masa-mod-hizli" title="H�zl� masa">'+masaRozetSembol('FAST',true)+'HIZLI</span>';
    if (hiz === '1') mod += '<span class="masa-mod masa-mod-yavas" title="Yava� masa">'+masaRozetSembol('SLOW',true)+'YAVA�</span>';
    if (mod) html += '<div class="masa-modlar">'+mod+'</div>';
    kart.find('.masa-rozet-grup').html(html);
    kart.find('#Mtr62BilgiPuan').addClass('rozet-bilgi-sayi');
    kart.find('#Mtr62BilgiDuello').addClass('rozet-bilgi-puan');
    if (!duello) kart.find('#Mtr62BilgiDuello').empty(); // Bos &nbsp; satiri kartta yer kaplamasin.
    kart.find('#SalonMasaOkeyListeSpeed, #SalonMasaBatakListeSpeed').addClass('rozet-bilgi-hiz');
    kart.find('#SalonMasaBatakListeBatakTipi').addClass('rozet-bilgi-ihale');
    kart.find('#SalonMasaOkeyListeGosterge').addClass('rozet-bilgi-gosterge');
    kart.find('#SalonMasaOkeyListeRenk').addClass('rozet-bilgi-renk');
    kart.find('#SalonMasaOkeyListeEs').addClass('rozet-bilgi-es');
    kart.find('#Mtr62BilgiSohbet').addClass('rozet-bilgi-sohbet');
    kart.find('#Mtr62BilgiIzlyc').addClass('rozet-bilgi-izleyici');
    kart.find('#Mtr62BilgiIzlycSayi').addClass('rozet-bilgi-izleyicisayi');
    kart.find('#Mtr62BilgiDurum').addClass('rozet-bilgi-durum');
    kart.find('#Mtr62BilgiD').addClass('rozet-bilgi-masaturu');
    masaRozetDurumYenile(kart);
    if (masaRozetAktifFiltre !== 'ALL') masaRozetKartiFiltrele(kart, masaRozetAktifFiltre);
}
function masaRozetDurumYenile(kart) {
    kart.find('.rozet-bilgi-sohbet,.rozet-bilgi-izleyici').each(function(){
        var text = $(this).text();
        $(this).toggleClass('rozet-bilgi-kapali', text.indexOf('Kapal�') > -1);
    });
    kart.find('.rozet-bilgi-durum').toggleClass('rozet-bilgi-oynaniyor', kart.find('.rozet-bilgi-durum').text().indexOf('Oynan�yor') > -1);
}
function masaRozetKartiFiltrele(kart, secim) {
    var tip = kart.attr('data-oyun-tipi') || 'OKY';
    var hiz = kart.attr('data-masa-speed') || '0';
    var duel = kart.attr('data-masa-duello') || '0';
    var gizle = (secim === 'OKY' && tip !== 'OKY') || (secim === 'BTK' && tip !== 'BTK') || (secim === '101' && tip !== '101') || (secim === 'PST' && tip !== 'PST') || (secim === 'TAV' && tip !== 'TAV') ||
        (secim === 'FAST' && hiz !== '2') || (secim === 'SLOW' && hiz !== '1') ||
        (secim === 'DUEL' && duel !== '1');
    kart.toggleClass('masa-rozet-filtre-disi', gizle);
}
function masaRozetFiltreleriGuncelle() {
    var filtre = $('#PencereAna').find('#MasaRozetFiltre');
    if (!filtre.length) filtre = $('#MasaRozetFiltre');
    if (!filtre.length) return;
    filtre.find('[data-rozet-filtre="OKY"]').toggle(lobiOyunIzinli('OKY'));
    filtre.find('[data-rozet-filtre="BTK"]').toggle(lobiOyunIzinli('BTK'));
    filtre.find('[data-rozet-filtre="101"]').toggle(lobiOyunIzinli('101'));
    filtre.find('[data-rozet-filtre="PST"]').toggle(lobiOyunIzinli('PST'));
    filtre.find('[data-rozet-filtre="TAV"]').toggle(lobiOyunIzinli('TAV'));
    filtre.find('button[data-rozet-filtre]').each(function(){
        var aktif = $(this).attr('data-rozet-filtre') === masaRozetAktifFiltre;
        $(this).toggleClass('is-active', aktif).attr('aria-pressed', aktif ? 'true' : 'false');
    });
}
$(document).on('click', '#PencereAna #MasaRozetFiltre [data-rozet-filtre]', function(){
	masaRozetAktifFiltre = $(this).attr('data-rozet-filtre') || 'ALL';
    masaTipiFiltresiYenile();
});
function masaTipiFiltresiYenile() {
    if (['OKY','BTK','101','PST','TAV'].indexOf(masaRozetAktifFiltre)>=0 && !lobiOyunIzinli(masaRozetAktifFiltre)) masaRozetAktifFiltre='ALL';
    $('#PencereAna #SalonMasalar > .Mtr62Tekil').each(function () {
        // Eski select filtrelemesinden kalan gorunmezlik sinifini temizle.
        $(this).removeClass('masatip-filtre-disi');
        masaRozetKartiFiltrele($(this), masaRozetAktifFiltre);
    });
    masaRozetFiltreleriGuncelle();
}

function masayukle(J,P)
{
var M = {};
M = J;
M.girdi = 0;
M.userdiv = [];
M.users = [];
M.taslars = [];
M.op = null;
M.acilan = "";
M.okey ="";
M.P = P;
mydata.masa = J.no;
var tabdiv = $("#IskeletTabButon").clone();
tabdiv.removeAttr("id");
tabdiv.removeClass("Gizli");
tabdiv.addClass("tabButonOrtakNC");
tabdiv.find("#TabIDDiv").text("masa"+J.no);
if(P==1)tabdiv.find("#TabBaslik").html("Masa");
if(P==0)tabdiv.find("#TabBaslik").html("�zle("+M.no+")");
tabdiv.find("#TabBaslik").on("click",function(){
$("#AnaTabicerik > div").addClass("Gizli");
$(mydata.pencere["masa"+M.no]).removeClass("Gizli")
$('#AnaTablar > div').removeClass("tabAktif");
tabdiv.addClass("tabAktif");
tabdiv.removeClass("tabSiradanVeri");
tabdiv.removeClass("tabYeniVeri");
if($("body").hasClass("WH500")) $("#PencereAna").addClass("MasaGorunur");
dizayn();
masascrl(M.no);
});
tabdiv.find("#TabKapatDiv").on("click",function()
{
var tabismi =$(this).closest(".tabButon").find("#TabBaslik").html();
if(tabismi.indexOf("Masa")>-1)
{
var masa = mydata.masalar.find(s => strInt(s.no) == strInt(M.no));
if(!masa)return;
var rbsay = 0;
var osay = 0;
for(var i=1;i<5;i++)
{
if(masa["nm"+i] == "3")rbsay++;
if(masa["nm"+i] == "1")osay++;
}		
var vmsg = "Masadan Kalkmak istedi�inize emin misiniz?";	
if(String(masa.turnuva)==="1")
{	
dialoguyari("Turnuva Masas�ndas�n�z ��kamazs�n�z.","Uyar�",null);
return;
}
//vmsg = "Turnuva masas�ndan ayr�l�rsan�z yeriniz 60 saniye korunacak. Bu s�rede yaln�z siz yeniden oturabilirsiniz. D�nmezseniz eleneceksiniz. Masadan ayr�lmak istiyor musunuz?";
else if(strInt(masa.drm) != 0 && osay>1) vmsg = "E�er masadan kalkarsan�z ve Yerinize <b>JOKER</b> oyuncu gelecek, e�er kaydeberse puan sizden d��ecektir. <br>Masadan ayr�lmak istiyor musunuz?";
//if(M.drm!=0 && M.due!="0" && osay>2)vmsg = "E�er masadan kalkarsan�z ve Yerinize <b>JOKER</b> oyuncu gelecek, e�er kaydeberse puan sizden d��ecektir.<br> Masadan ayr�lmak istiyor musunuz?";
dialogonay(vmsg,"Onay Sorusu",function(){
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"MASA"},{"prm":"KALK"},{"prm":M.no}]}));    
if(tabdiv.hasClass("tabAktif"))mydata.tablar["lobi0"].trigger("click");
M.taslars = [];
if(mydata.pencere["masa"+M.no] && mydata.pencere["masa"+M.no][0]?.mtrSesIptal) mydata.pencere["masa"+M.no][0].mtrSesIptal();
$(mydata.pencere["masa"+M.no]).remove();
$(tabdiv).remove();
delete mydata.tablar["masa"+M.no];
delete mydata.pencere[M.no];
if("undefined" !== typeof mydata.masadata){
try{mydata.masadata[M.no].maser.stop();}catch(e){}
delete mydata.masadata[M.no];
}
})
}
else
{
dialogonay("�zledi�iniz "+M.no+" numaral� masadan kalkmak istedi�inize emin misiniz?","Onay Sorusu",function(){	
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"MASA"},{"prm":"IZLEKALK"},{"prm":M.no}]}));
if(tabdiv.hasClass("tabAktif"))mydata.tablar["lobi0"].trigger("click");
M.taslars = [];
if(mydata.pencere["masa"+M.no] && mydata.pencere["masa"+M.no][0]?.mtrSesIptal) mydata.pencere["masa"+M.no][0].mtrSesIptal();
$(mydata.pencere["masa"+M.no]).remove();
$(tabdiv).remove();
delete mydata.tablar["masa"+M.no];
delete mydata.pencere["masa"+M.no];
if("undefined" !== typeof mydata.masadata){
try{mydata.masadata[M.no].maser.stop();}catch(e){}
delete mydata.masadata[M.no];
}
})
}
});
mydata.tablar["masa"+M.no]=tabdiv;
if(P==1)tabdiv.insertAfter($( "#TabKlavuz1" ));
if(P==0)tabdiv.insertBefore($( "#TabKlavuz2" ));
var otipi = masaTipi(M);
if(otipi=="BTK")
{
$("body").addClass("BaseBatak");
var maindiv = $("#IskeletMasaBatak").clone();
}
else
{
$("body").removeClass("BaseBatak");	
var maindiv = $("#IskeletMasaOkey").clone();
}
maindiv.removeClass("Gizli");
maindiv.addClass("Tab");
maindiv.addClass(otipi);
maindiv.attr("id","masa"+M.no);
maindiv.find("div#MasaButonBotEksi").addClass("Gizli");
maindiv.find("#MasaNickAlt").addClass("Gizli");
maindiv.find("#MasaNickDiv").addClass("Gizli");
maindiv.find(".MasaNickOrtak").addClass("Mtr6523");
maindiv.find('img#MasaResimImg').attr("src",baseUrlA + "res/avatarsaydam.png?ver="+Mtrv97+"");
maindiv.find('#TemizleButonDiv').attr('style','background-image: url("' + baseUrlA + 'res/oyun/icon_temizle.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#IsmarlaButonDiv').attr('style','background-image: url("' + baseUrlA +window.AyarIsmarlaDef+'?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#GulButonDiv').attr('style','background-image: url("' + baseUrlA + window.AyarSmileyDef+'?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#GonderButonDiv').attr('style','background-image: url("' + baseUrlA+ 'res/oyun/icon_gonder.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#ResuploadDiv').attr('style','background-image: url("' + baseUrlA+ 'res/oyun/resupload.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find("#MasaOkeyYaziInp").attr("placeholder","Mesaj�n�z...");
maindiv.find("#MasaOkeyYaziInp").attr("maxlength","200");
sesButonuEkle(maindiv, M.no, "masa");
if(P==0)
{
maindiv.find("#MasaNickAlt").removeClass("Gizli");
maindiv.find("#MasaNickAlt").closest("td").attr("style","width:10%");
maindiv.find("#OkeyIstakaDiv").addClass("Gizli");
maindiv.find("#MasaButonIslevDiv").addClass("Gizli");
maindiv.find(".masaislevdis").addClass("Gizli");
maindiv.find(".mobilislevbuton").addClass("Gizli");
maindiv.find("#BatakAltKartDis").addClass("Gizli");
maindiv.find("#MasaButonOtoPilot").addClass("Gizli");
J.yer = 0;	
J.i = 1;
}
maindiv.find("#MasaYaziInp").attr("placeholder","Mesaj�n�z...");
var Lpress ='';
maindiv.find(".Mtr172").on("touchstart", function(e) {
var M = this;
Lpress = setTimeout(function(){
$(M).trigger("contextmenu");
var clientX = e.originalEvent.touches[0].clientX;
var clientY = e.originalEvent.touches[0].clientY;
SwMenu(clientX,clientY);	
},500);
});
maindiv.find(".Mtr172").on("touchend touchmove",function()
{
if(Lpress!==null){clearTimeout(Lpress);Lpress=null;};
});
var Bdiv = maindiv.find("#GulNesneDiv");
var sml=1;
Bdiv.html("");
var fragment = document.createDocumentFragment();
var masaInput = maindiv.find("#MasaOkeyYaziInp");
var iskeletIcon = $("#IskeletSmileyIcon");
$.each(window.AyarSmileyListe, function(index, item) {
    var idata = item[0]; 
    var mdiv = iskeletIcon.clone().removeAttr("id").removeClass("Gizli");
    mdiv.attr("title", idata);
    mdiv.addClass("MtrSmileyTikla");
    var mikon = mdiv.find('#IconImg');
    mikon.attr("alt", idata).addClass("MtrS-" + index);
    fragment.appendChild(mdiv[0]);
    sml++;
});
Bdiv[0].appendChild(fragment);
Bdiv.off("click", ".MtrSmileyTikla").on("click", ".MtrSmileyTikla", function() {
    var mevcutYazi = masaInput.val();
    var smileyKodu = $(this).attr("title");
    masaInput.val(mevcutYazi + smileyKodu);
});

maindiv.find("#GulButonDiv").on("click",function(event)
{
event.stopPropagation();  
maindiv.find(".Mtr562").blur();
maindiv.find("#GulNesneDiv").toggleClass("Gizli");    
});
maindiv.find("#IsmarlaNesneDiv").html('<div id="IsmarlaMenu" class="butonYesil butonText OrtaFont">Bilgiler</div><div style="clear: both;"></div>');
var sml=1;
$.each(window.AyarIsmarlaListe, function(index) 
{
var img = window.AyarIsmarlaListe[index][3];
var mdiv = 	$("#IskeletIsmarlaIcon").clone();
mdiv.removeClass("Gizli");
mdiv.removeAttr("id");
mdiv.find('#IconImg').attr("src",baseUrlA + img+"?ver="+Mtrv97);
mdiv.on("click",function()
{
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"MASA"},{"prm":"ISMARLA"},{"prm":M.no},{"prm":"2"},{"prm":index},{"prm":"masa"}]}));	
});
maindiv.find("#IsmarlaNesneDiv").append(mdiv);
if(sml>4) {maindiv.find("#IsmarlaNesneDiv").append('<div style="clear: both;"></div>');sml=0;}
sml++;
});
maindiv.find("#IsmarlaButonDiv").on("click",function(event)
{
if(mydata.gitip == 1)
{
dialoguyari("Misafirken Ismarlama Yapamazs�n�z, L�tfen kay�t olunuz.","Hata",null);
return;	
}		
event.stopPropagation();  
maindiv.find("#IsmarlaNesneDiv").toggleClass("Gizli");
});
maindiv.find("#TemizleButonDiv").on("click",function()
{
dialogonay("Masa sohbet ge�mi�inizi temizlemek istedi�inize emin misiniz?","Onay Sorusu",function(){
lhtml = '<div class="RenkSohbetTemizlendi Yazilar OrtaFont">*** Masa sohbeti ge�mi�iniz temizlendi.</div>';
maindiv.find("#MasaYaziTahtasi").html(lhtml);
})    
});
$(maindiv).contextMenu({
selector: '.Mtr172',
className: 'iw-contextMenu iw-created iw-cm-menu iw-curMenu OrtaFont',
autoHide: false,
trigger: 'right',
reposition: false,
items: {},
build:function(optf){
var aa = strInt(mydata.lobidata.yetkib);
var ab = strInt(mydata.lobidata.yetkib2);
var pdiv = $(optf).parent().attr("id");	
if(pdiv=="DavetNickler"){return false;}    
this.items= {};
masano = 	$(optf).closest(".Tab").attr("id");
bmyet=0;
masano = masano.split("masa")[1];
bumasa = mydata.masadata[masano];
if(bumasa.op == mydata.kull)bmyet=1;
if(bmyet==1 || mydata.lobidata.yetkis>1)
{
this.items.msohbet = {"name":"Masa Sohbetini A�/Kapat"};	
this.items.mizle = {"name":"Masay� izleyiciye A�/Kapat"};
this.items.mtemizle = {"name":"Masa Sohbetini Temizle"};	
if(mydata.lobidata.yetkis>1)this.items.mdagit = {"name":"Masay� Da��t (Masadakileri At)"};
}
this.items.hmesag = {"name":"Haz�r Mesajlar"};	
},
callback: function(itemKey, opt){ 
if(itemKey=="msohbet")
{
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASASOHBETACKAPAT"},{"prm":M.no}]}));		
}
if(itemKey=="mizle")
{
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASAIZLEYICIACKAPAT"},{"prm":M.no}]}));		
}
if(itemKey=="mtemizle")
{
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASASOHBETTEMIZLE"},{"prm":M.no}]}));		
}
if(itemKey=="mdagit")
{
dialogonay(M.no+" numaral� masay� da��tmak istedi�inize (masadaki herkesi atmak istedi�inize) Emin misiniz?","Onay",function(){
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASAYIDAGIT"},{"prm":M.no}]}));			
})  	
}
else if(itemKey == "hmesag")
{
$("#modalHazirMsgSalon").addClass("show");
$("#modalHazirMsgSalon").find(".btn-close, #DlgButonIptal").off("click");
$("#modalHazirMsgSalon").find(".btn-close, #DlgButonIptal").on("click",function(){$("#modalHazirMsgSalon").removeClass("show");});
$("#modalHazirMsgSalon").find("#modalbaslik").html("Masa - Haz�r Mesajlar");
$("#modalHazirMsgSalon").find("#SlctHgMsg").empty();
var lbm = window.AyarHazirMsjMasaListe;
for(ia=0;ia<lbm.length;ia++)
{
opH = "<option value='"+ia+"'>"+lbm[ia]+"</option>"; 
$("#modalHazirMsgSalon").find("#SlctHgMsg").append(opH);	
}
$("#modalHazirMsgSalon").find("#DlgButonTamam").off("click");
$("#modalHazirMsgSalon").find("#DlgButonTamam").on("click",function(){
var smj = $("#modalHazirMsgSalon").find("#SlctHgMsg").val();
if(smj == null){
dialoguyari("G�nderilecek mesaj se�in","Hata",null);
return;
}
var msj = lbm[smj];
if("undefined" != typeof msj && null != msj) ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"MMESAJ"},{"prm":M.no},{"prm":msj}]}));
$("#modalHazirMsgSalon").removeClass("show");	
});
}
}
});
if (!M.masano) M.masano = M.no;
var stikhtml = "Masa # : "+M.masano+"<br>";
if("undefined"  !== typeof M.due && M.due!="0") {stikhtml+="D�ello Masas�<br>"+parseInt(M.due).toLocaleString()+" Puan<br>";}else{stikhtml+="";}
if(masaTipi(M)=="BTK")
{
if(M.mtipi=="0")stikhtml+="�haleli";
if(M.mtipi=="1")stikhtml+="�hale (Artt�rmal�)";
if(M.mtipi=="2")stikhtml+="Koz Ma�a";
if(M.mtipi=="2" && M.yan && M.yan !="0")stikhtml+=" (Yan " + M.yan +")";
}
else
{	
if("undefined"  !== typeof M.gost && M.gost=="1") {stikhtml+="G�stergeli";}else{stikhtml+="G�stergesiz";}
stikhtml+="<br>";
if("undefined"  !== typeof M.renk && M.renk=="1") {stikhtml+="Renkli";}else{stikhtml+="Renksiz";}
}
stikhtml+="<br>";
if("undefined"  !== typeof M.es && M.es=="1") {stikhtml+="E�li";}else{stikhtml+="E�siz";}	
stikhtml+="<br>";
stikhtml+= parseInt(M.puan).toLocaleString()+pstr+"<br>";
maindiv.find('#MasaAyarlarDiv').html(stikhtml);
stikhtml = "";
if("undefined"  !== typeof M.shbt && M.shbt=="1") {stikhtml+="Sohbet A��k";}else{stikhtml+="Sohbet Kapal�";}
stikhtml+="<br>";
if("undefined"  !== typeof M.izlyc && M.izlyc=="1") {stikhtml+="�zleyiciye A��k";}else{stikhtml+="�zleciye Kapal�";}
if("undefined"  !== typeof M.om && M.om=="1") {stikhtml+="<br>�zel Masa";}
if("undefined"  !== typeof M.sf && M.sf=="1") {stikhtml+="<br>�ifreli Masa";}
maindiv.find('#MasaAyarlarDiv2').html(stikhtml);
var sag = "1";
var ust = "2";
var sol = "3";
if(J.yer =="1")
{
sag = "2";
ust = "3";
sol = "4";
}
if(J.yer =="2")
{
sag = "3";
ust = "4";
sol = "1";
}
if(J.yer =="3")
{
sag = "4";
ust = "1";
sol = "2";
}
maindiv.find("#MasaButonMobilMesajlar").on("click",function()
{
if(!$(this).hasClass("MobilAktifButon"))
{
maindiv.find(".MobilAktifButon").trigger("click");	
maindiv.find("#MasaMesajContainer").removeClass("MobilGizle");
}	
else
{
maindiv.find("#MasaMesajContainer").addClass("MobilGizle");	
}	
$(this).toggleClass("MobilAktifButon");
});
maindiv.find("#MasaButonMobilNickler").on("click",function()
{
if(!$(this).hasClass("MobilAktifButon"))
{
maindiv.find(".MobilAktifButon").trigger("click");	
maindiv.find("#MasaNickContainer").removeClass("MobilGizle");
}	
else
{
maindiv.find("#MasaNickContainer").addClass("MobilGizle");	
}	
$(this).toggleClass("MobilAktifButon");	
});
maindiv.find("#MasaButonSkorlar").on("click",function()
{
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"OKEY"},{"prm":"SKORISTE"},{"prm":M.no}]})); 
});
maindiv.find("#MasaButonBanListe").on("click",function()
{
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"MASA"},{"prm":"MASABANLISTE"},{"prm":M.no}]})); 
});
maindiv.find("#MasaButonKalk,#MasaButonKalkMobil").on("click",function()
{
mydata.tablar["masa"+M.no].find("#TabKapatDiv").trigger("click");	
});
maindiv.find("#MasaButonSikayet").on("click",function()
{
dialogonay("Masa �ikayeti olu�turulacak Emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"MASA"},{"prm":"SIKAYET"},{"prm":M.no}]}));    
})	
});
maindiv.find(".MasaNissckOrtak").on("click",function()
{
if(!$(this).find("#MasaNickDiv").hasClass("Gizli"))
{
var Nc = $(this).find("#MasaNickDiv").text();	
ozelac(Nc,1);	
}
});
maindiv.find("#MasaNickSag").find("#MasaButonBotArti").on("click",function()
{
dialogonay("Se�ti�iniz konuma bot eklemek istedi�inize emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"OKEY"},{"prm":"BOTEKLE"},{"prm":M.no},{"prm":sag}]}));    
})	
});
maindiv.find("#MasaNickUst").find("#MasaButonBotArti").on("click",function()
{
dialogonay("Se�ti�iniz konuma bot eklemek istedi�inize emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"OKEY"},{"prm":"BOTEKLE"},{"prm":M.no},{"prm":ust}]}));    
})	
});
maindiv.find("#MasaNickSol").find("#MasaButonBotArti").on("click",function()
{
dialogonay("Se�ti�iniz konuma bot eklemek istedi�inize emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"OKEY"},{"prm":"BOTEKLE"},{"prm":M.no},{"prm":sol}]}));    
})	
});
maindiv.find("#MasaNickSag").find("#MasaButonBotEksi").on("click",function()
{
dialogonay("Se�ti�iniz konumdaki botu ��kartmak istedi�inize emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"OKEY"},{"prm":"BOTCIKART"},{"prm":M.no},{"prm":sag}]}));    
})	
});
maindiv.find("#MasaNickUst").find("#MasaButonBotEksi").on("click",function()
{
dialogonay("Se�ti�iniz konumdaki botu ��kartmak istedi�inize emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"OKEY"},{"prm":"BOTCIKART"},{"prm":M.no},{"prm":ust}]}));    
})	
});
maindiv.find("#MasaNickSol").find("#MasaButonBotEksi").on("click",function()
{
dialogonay("Se�ti�iniz konumdaki botu ��kartmak istedi�inize emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"OKEY"},{"prm":"BOTCIKART"},{"prm":M.no},{"prm":sol}]}));    
})	
});
maindiv.find("#MasaButonMobilDiger").on("click",function()
{
if(!$(this).hasClass("MobilAktifButon"))
{
maindiv.find(".MobilAktifButon").trigger("click");		
maindiv.find("#MasaDivDigerIcerik").removeClass("MobilGizle");	
}
else
{
maindiv.find("#MasaDivDigerIcerik").addClass("MobilGizle");
}
$(this).toggleClass("MobilAktifButon");
});
maindiv.find("#MasaButonMobilInfo").on("click",function()
{
if(!$(this).hasClass("MobilAktifButon"))
{
maindiv.find(".MobilAktifButon").trigger("click");	
maindiv.find("#Mtr251Info").removeClass("MobilGizle");	
}
else
{
maindiv.find("#Mtr251Info").addClass("MobilGizle");
}
$(this).toggleClass("MobilAktifButon");
});
maindiv.find("#MasaButonExtPanel").on("click",function()
{
if($(this).hasClass("PanelAktifButon"))
{
$(this).removeClass("PanelAktifButon");
if($("#AnaUstPanelExt").hasClass("AnaUstPanelExtPos")) $("#AnaUstPanelExt").addClass("Gizli")
}
else	
{
$(this).addClass("PanelAktifButon");	
$(".AnaUstPanelExtPos").css("top", $("#AnaTabPanel").height()+"px");
$(".AnaUstPanelExtPos").css("right", "53px");
if($("#AnaUstPanelExt").hasClass("AnaUstPanelExtPos")) $("#AnaUstPanelExt").removeClass("Gizli")
}	
});
maindiv.find("#MasaOkeyButonElimiDiz").attr("tooltip","Elimi Seri Diz");
maindiv.find("#MasaOkeyButonElimiCiftDiz").attr("tooltip","Elimi �ift Diz");
maindiv.find(".OkeyTasAlaniAlDis").attr("tooltip","Ta� Alma Alan�");
maindiv.find(".OkeyTasAlaniAtDis").attr("tooltip","Ta� Atma Alan�");
maindiv.find("#OkeyTasAlaniGosterge").parent(".OkeyTasAlaniCerceve").attr("tooltip","G�sterge Alan�");
maindiv.find("#OkeyTasAlaniCek").parent(".OkeyTasAlaniCerceve").attr("tooltip","Ta� �ekme ve Oyun Bitirme Alan�");
maindiv.find("#MasaOkeyButonCiftGit").attr("tooltip","�ifte Git");
maindiv.find("#MasaOkeyButonTurDon").attr("tooltip","Tur D�n");
maindiv.find("div#MasaButonBotArti").attr("tooltip","Bot Ekle");
maindiv.find("div#MasaButonBotEksi").attr("tooltip","Bot ��kar");
maindiv.find("#MasaOkeyButonAyar").attr("tooltip","Masa Ayarlar�");
maindiv.find("#MasaButonSkorlar").attr("tooltip","Masa Skorlar�");
maindiv.find("#MasaButonBanListe").attr("tooltip","Masa Ban Listesi");
maindiv.find("#MasaButonKalk").attr("tooltip","Masasan Kalk");
maindiv.find("#MasaButonSikayet").attr("tooltip","Masa �ikayeti");
maindiv.find("#MasaOkeyButonCiftGit").on("click",function()
{
if(M.drm!=1){dialoguyari("Oyun ba�lamadan �ifte gidemezsiniz.","Uyar�",null);return;}
dialogonay("�ifte gitmek istedi�inize emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"OKEY"},{"prm":"CIFTEGIT"},{"prm":M.no}]})); 	
})
});
maindiv.find("#MasaOkeyYaziInp").on("keydown",function(e)
{
if (e.keyCode === 9)return false;
if (e.key === 'Enter' || e.keyCode === 13)
{
	e.preventDefault();
mmesaj(M.no,this.value);	
this.value = '';
return false;
}    
});
maindiv.find("#GonderButonDiv, #GonderButonMobilDiv").on("click",function()
{
var msa = maindiv.find("#MasaOkeyYaziInp");
mmesaj(M.no,msa.val());
msa.val("");    
});
maindiv.find("#ResuploadDiv").on("click",function()
{
if(mydata.lobidata.rgm=="0")
{
var hme = "Bu �zellik Kapal�.";	
dialoguyari(hme,"Hata",null);
$("#resvalue").html("<span style='color:red'><b>"+hme+"</b></span>");
$("#ressec").attr("disabled","disabled");
return;	
}

if(mydata.lobidata.rgm=="1" && mydata.lobidata.yetkis == "0" && mydata.lobidata.prem == "0")
{
var hme = "Bu �zelli�i sadece Gold yada Yetkili kullanabilir.";	
dialoguyari(hme,"Hata",null);
$("#resvalue").html("<span style='color:red'><b>"+hme+"</b></span>");
$("#ressec").attr("disabled","disabled");
return;	
}	
if(mydata.lobidata.rgm=="2" && mydata.lobidata.yetkis == "0")
{
var hme = "Bu �zelli�i Yetkili kullanabilir.";		
dialoguyari(hme,"Hata",null);
$("#resvalue").html("<span style='color:red'><b>"+hme+"</b></span>");
$("#ressec").attr("disabled","disabled");
return;	
}	
if(strInt(mydata.lobidata.rgp)>strInt(mydata.lobidata.puan))
{
var hme = "Bu �zelli�i kullanabilmek i�in en az "+mydata.lobidata.rgp+" puan olmal�.";		
dialoguyari(hme,"Hata",null);
$("#resvalue").html("<span style='color:red'><b>"+hme+"</b></span>");
$("#ressec").attr("disabled","disabled");
return;	
}
$("#ressec").removeAttr("disabled");	
ResGonder("masa",M.no);	
});
maindiv.find("#MasaButonOtoPilot").on("click",function()
{
if(M.drm!=1){
dialoguyari("Oto pilot �zelli�ini kullanabilmeniz i�in oyunun ba�lam�� olmas� gerekmektedir.","Uyar�",null);
return;
}
if($(this).find(".otopilot").hasClass("off"))
{
$(this).find(".otopilot").removeClass("off").addClass("on");	
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"MASA"},{"prm":"OTOPILOT"},{"prm":M.no},{"prm":"1"}]}));	
}
else
{
$(this).find(".otopilot").removeClass("on").addClass("off");	
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"MASA"},{"prm":"OTOPILOT"},{"prm":M.no},{"prm":"0"}]}));	
}

});



maindiv.find("#MasaButonOtoPilot").on("change",function()
{
if(M.drm!=1){
dialoguyari("Oto pilot �zelli�ini kullanabilmeniz i�in oyunun ba�lam�� olmas� gerekmektedir.","Uyar�",null);
$(this).prop("checked",false);
return;
}
if($(this).is(':checked'))
{	
$(this).prop("checked",false);
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"MASA"},{"prm":"OTOPILOT"},{"prm":M.no},{"prm":"1"}]}));
}	
else
{	
$(this).prop("checked",true);
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"MASA"},{"prm":"OTOPILOT"},{"prm":M.no},{"prm":"0"}]}));
}
return;
});
maindiv.find("#MasaOkeyButonTurDon").on("click",function()
{
if(M.drm!=1){dialoguyari("Oyun ba�lamadan tur d�nemezsiniz.","Uyar�",null);return;}
dialogonay("Tur d�nerken elinizde en az 1 okey olmas� gereklidir ve bu okeylerden biri otomatik yere at�lacakt�r. Tur d�nmek istedi�inize emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto":skomuter, "veri": [{"prm":"OKEY"},{"prm":"TURDON"},{"prm":M.no}]})); 	
})	
});
maindiv.find("#MasaOkeyButonElimiCiftDiz").on("click", function() {
    const masadata = mydata.masadata[M.no];
    if (masadata.drm != 1) {
        dialoguyari("Oyun Ba�lamadan El Dizemezsiniz", "Uyar�", null);
        return;
    }
    function calculateOkeyValue(acilanTas) {
        const acilanVal = strInt(acilanTas) % 52;
        const suitBase = Math.floor(acilanVal / 13) * 13;
        return suitBase + ((acilanVal % 13 + 1) % 13);
    }
    function getSortValue(tile, okeyValue) {
        const val = strInt(tile);
        if (val > 103) return okeyValue; 
        if (val % 52 === okeyValue) return 104; 
        return val % 52; 
    }
    function updateHandUI(hand) {
        const realOkeyTileId = strInt(masadata.okey);
        for (let i = 0; i < 30; i++) { 
            const tileId = hand[i];
            const slot = maindiv.find("#Nesne" + i);
            if (tileId !== null && typeof tileId !== "undefined") {
                slot.addClass("OkeyTaslar");
                slot.removeClass("OkeyTaslarBos");
                let imageUrl;
                if (tileId === realOkeyTileId || tileId === (realOkeyTileId + 52)) {
                    imageUrl = `${baseUrlA}res/okey/tokey.png?ver=${Mtrv97}`;
                } else {
                    const tileImgName = Ktaslar[tileId] || "bos";
                    imageUrl = `${baseUrlA}res/okey/t${tileImgName}.png?ver=${Mtrv97}`;
                }
                slot.css({ "background-image": `url('${imageUrl}')` });
            } else {
                slot.addClass("OkeyTaslarBos");
                slot.removeClass("OkeyTaslar");
                const imageUrl = `${baseUrlA}res/okey/tbos.png?ver=${Mtrv97}`;
                slot.css({ "background-image": `url('${imageUrl}')` });
            }
        }
    }
    function findPairs(hand, okeyValue, groupedTiles, usedTiles) {
        const valueMap = new Map();
        for (const tile of hand) {
            const sVal = strInt(tile);
            let effectiveValue;
            if (sVal % 52 === okeyValue && sVal < 104) {
                continue; 
            }
            if (sVal > 103) {
                effectiveValue = okeyValue; 
            } else {
                effectiveValue = sVal % 52;
            }
            if (!valueMap.has(effectiveValue)) {
                valueMap.set(effectiveValue, []);
            }
            valueMap.get(effectiveValue).push(tile);
        }
        for (const [value, tiles] of valueMap.entries()) {
            if (tiles.length > 1) { 
                groupedTiles.push(...tiles, null);
                tiles.forEach(t => usedTiles.add(strC(t))); 
            }
        }
    }
    if ("undefined" === typeof M.taslars) return;
    const originalHand = M.taslars.filter(t => t !== null && typeof t !== "undefined");
    if (originalHand.length < 14) return;
    const okeyValue = calculateOkeyValue(masadata.acilan);
    const sortedHand = [...originalHand].sort((a, b) => {
        return getSortValue(a, okeyValue) - getSortValue(b, okeyValue);
    });
    let groupedTiles = []; 
    let usedTiles = new Set();
    findPairs(originalHand, okeyValue, groupedTiles, usedTiles);
    const usedTileIds = new Set(groupedTiles.filter(t => t !== null).map(strC));
    const remainingTiles = originalHand
        .filter(t => !usedTileIds.has(strC(t)))
        .sort((a, b) => getSortValue(a, okeyValue) - getSortValue(b, okeyValue));
    M.taslars = [...groupedTiles, ...remainingTiles];
    updateHandUI(M.taslars);

});
maindiv.find("#MasaOkeyButonElimiDiz").on("click", function() {
    const masadata = mydata.masadata[M.no];
    if (masadata.drm != 1) {
        dialoguyari("Oyun Ba�lamadan El Dizemezsiniz", "Uyar�", null);
        return;
    }

    // ws.send(jsy({"proto":skomuter, "veri": [{"prm":"OKEY"},{"prm":"ELDIZ"},{"prm":M.no}]}));
    // return;
function calculateOkeyValue(acilanTas) {
        const acilanVal = strInt(acilanTas) % 52; 
        const suitBase = Math.floor(acilanVal / 13) * 13;
        return suitBase + ((acilanVal % 13 + 1) % 13);
    }
    function getSortValue(tile, okeyValue) {
        const val = strInt(tile);
        if (val > 103) return okeyValue;
        if (val % 52 === okeyValue) return 104; 
        return val % 52; 
    }
    function findAvailableTile(hand, valueToFind, okeyValue, usedTiles, currentRun) {
        const currentRunSet = new Set(currentRun.map(strC));
        
        return hand.find(s => {
            const sVal = strInt(s);
            if (usedTiles.has(strC(sVal)) || currentRunSet.has(strC(sVal))) {
                return false;
            }
            let effectiveVal = sVal;
            if (sVal > 103) {
                effectiveVal = okeyValue;
            } else if (sVal % 52 === okeyValue) {
                return false; 
            }

            return (effectiveVal % 52) === (valueToFind % 52);
        });
    }
    function findRuns(sortedHand, okeyValue, groupedTiles, usedTiles) {
        for (let i = 0; i < sortedHand.length; i++) {
            const tile = sortedHand[i];
            if (usedTiles.has(strC(tile))) continue; 
            let P = strInt(tile);
            if (P > 103) P = okeyValue; 
            let currentRun = [];
            for (let dd = -1; dd < 15; dd++) {
                let sP = P + dd;
                
                const foundTile = findAvailableTile(sortedHand, sP, okeyValue, usedTiles, currentRun);

                if (foundTile) {
                    currentRun.push(foundTile);
                    if (sP % 13 === 12) {
                        sP = sP - 12; 
                        const wrapTile = findAvailableTile(sortedHand, sP, okeyValue, usedTiles, currentRun);
                        if (wrapTile) {
                            currentRun.push(wrapTile);
                        }
                        break; 
                    }
                } else {
                    break; 
                }
            }
            if (currentRun.length > 2) {
                groupedTiles.push(...currentRun, null);
                currentRun.forEach(t => usedTiles.add(strC(t))); 
            }
        }
    }
    function findSets(sortedHand, okeyValue, groupedTiles, usedTiles) {
        for (let i = 0; i < sortedHand.length; i++) {
            const tile = sortedHand[i];
            if (usedTiles.has(strC(tile))) continue;
            let P = strInt(tile);
            if (P > 103) P = okeyValue;
            const tileNumber = P % 13; 
            let potentialSet = sortedHand.filter(s => {
                const val = strInt(s);
                if (usedTiles.has(strC(s))) return false; 
                if (val % 52 === okeyValue) return false; 
                if (val > 103) return (okeyValue % 13) === tileNumber; 
                return (val % 13) === tileNumber;
            });
            let finalSet = [];
            let seenColors = new Set();
            for(const t of potentialSet) {
                const val = strInt(t);
                const color = Math.floor((val % 52) / 13); 
                if (!seenColors.has(color)) {
                    finalSet.push(t);
                    seenColors.add(color);
                }
                else if (val > 103) {
                    finalSet.push(t);
                }
            }
            if (finalSet.length > 2) {
                groupedTiles.push(...finalSet, null); 
                finalSet.forEach(t => usedTiles.add(strC(t)));
            }
        }
    }
    function updateHandUI(hand) {
        const realOkeyTileId = strInt(masadata.okey);
        for (let i = 0; i < 30; i++) { 
            const tileId = hand[i];
            const slot = maindiv.find("#Nesne" + i);
            if (tileId !== null && typeof tileId !== "undefined") {
                slot.addClass("OkeyTaslar");
                slot.removeClass("OkeyTaslarBos");
                let imageUrl;
                if (tileId === realOkeyTileId || tileId === (realOkeyTileId + 52)) {
                    imageUrl = `${baseUrlA}res/okey/tokey.png?ver=${Mtrv97}`;
                } else {
                    const tileImgName = Ktaslar[tileId] || "bos"; 
                    imageUrl = `${baseUrlA}res/okey/t${tileImgName}.png?ver=${Mtrv97}`;
                }
                slot.css({ "background-image": `url('${imageUrl}')` });
            } else {
                slot.addClass("OkeyTaslarBos");
                slot.removeClass("OkeyTaslar");
                const imageUrl = `${baseUrlA}res/okey/tbos.png?ver=${Mtrv97}`;
                slot.css({ "background-image": `url('${imageUrl}')` });
            }
        }
    }
    if ("undefined" === typeof M.taslars) return;

    const originalHand = M.taslars.filter(t => t !== null && typeof t !== "undefined");
    if (originalHand.length < 14) return;
    const okeyValue = calculateOkeyValue(masadata.acilan);
    const sortedHand = [...originalHand].sort((a, b) => {
        return getSortValue(a, okeyValue) - getSortValue(b, okeyValue);
    });
    let groupedTiles = []; 
    let usedTiles = new Set();
    findRuns(sortedHand, okeyValue, groupedTiles, usedTiles);
    findSets(sortedHand, okeyValue, groupedTiles, usedTiles);
    const usedTileIds = new Set(groupedTiles.filter(t => t !== null).map(strC));
    const remainingTiles = originalHand.filter(t => !usedTileIds.has(strC(t))).sort((a, b) => getSortValue(a, okeyValue) - getSortValue(b, okeyValue));
	M.taslars = [...groupedTiles, ...remainingTiles];
    updateHandUI(M.taslars);

});
// Okey cift tik: Android / iOS / PC icin dokunma tamamlandiginda algila.
// Touch/pointer hareketleri draggable'a birakilir; dokunmayi burada engellemiyoruz.
var ciftTikSon = { anahtar: "", zaman: 0, elRef: null };
var ciftTikDokunma = null;
var ciftTikSonMobilAt = 0;
var ciftTikSurukleIptal = false;
var CIFT_TIK_ARALIK = 800;
var CIFT_TIK_MIN_ARALIK = 65;
var CIFT_TIK_MAX_BASILI = 550;
var CIFT_TIK_HAREKET = 13;
// Dokunmatik cihazda kucuk istemsiz hareket draggable baslatmasin.
// Farede eski surukleme hassasiyeti aynen korunur.
var ciftTikMobilDokunma = (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
    ("ontouchstart" in window && (!window.matchMedia || window.matchMedia("(hover: none)").matches));
var ciftTikSuruklemeMesafesi = ciftTikMobilDokunma ? 14 : 1;

function ciftTikAyarAcik() {
    // Mevcut protokol korunuyor: 1 = cift tik kapali, diger degerler = acik.
    return !mydata.lobidata || String(mydata.lobidata.cfttk) !== "1";
}
function ciftTikSifirla() {
    ciftTikSon.anahtar = "";
    ciftTikSon.zaman = 0;
    ciftTikSon.elRef = null;
}
function ciftTikSuruklemeBasladi() {
    // Suruklenen tas bir onceki dokunmayla cift tik olusturmamali.
    ciftTikSurukleIptal = true;
    ciftTikDokunma = null;
    ciftTikSifirla();
}
function ciftTikAnahtar(el) {
    if (!el || !el.id) return "";
    if (el.id === "OkeyTasAlaniAl") return "al";
    if (el.id === "OkeyTasAlaniCek") return "cek";
    if (el.id.indexOf("Nesne") !== 0 || $(el).hasClass("OkeyTaslarBos")) return "";
    var sira = Number(el.id.substring(5));
    if (!Number.isInteger(sira) || sira < 0 || sira >= 30) return "";
    var tas = M.taslars && M.taslars[sira];
    if (tas === null || typeof tas === "undefined" || isNaN(tas)) return "";
    return "tas:" + sira + ":" + String(tas);
}
function ciftTikKomutGonder(anahtar) {
    if (!ciftTikAyarAcik()) return;
    var islem, deger = -1;
    if (anahtar === "al") islem = "TASAL";
    else if (anahtar === "cek") islem = "TASCEK";
    else if (anahtar.indexOf("tas:") === 0) {
        var parca = anahtar.split(":");
        var sira = Number(parca[1]);
        var tas = M.taslars && M.taslars[sira];
        if (tas === null || typeof tas === "undefined" || isNaN(tas) || String(tas) !== parca[2]) return;
        islem = "TASAT";
        deger = strC(tas);
    } else return;
    ws.send(jsy({ "proto": skomuter, "veri": [
        {"prm":"OKEY"}, {"prm":islem}, {"prm":M.no}, {"prm":deger}
    ]}));
}
function ciftTikKaydet(anahtar) {
    if (mydata.masadata[M.no] !== M || M.P != 1 || !ciftTikAyarAcik() || !anahtar) { ciftTikSifirla(); return; }
    if (ciftTikSon.elRef !== M.taslars) ciftTikSifirla();
    var simdi = Date.now();
    var fark = simdi - ciftTikSon.zaman;
    if (ciftTikSon.anahtar === anahtar && fark >= CIFT_TIK_MIN_ARALIK && fark <= CIFT_TIK_ARALIK) {
        ciftTikSifirla();
        ciftTikKomutGonder(anahtar);
    } else {
        ciftTikSon.anahtar = anahtar;
        ciftTikSon.zaman = simdi;
        ciftTikSon.elRef = M.taslars;
    }
}
function ciftTikKonum(ev) {
    var t = (ev.changedTouches && ev.changedTouches[0]) || ev;
    return { x: t.clientX, y: t.clientY };
}
function ciftTikBasla(e) {
    var ev = e.originalEvent || e;
    if (ev.pointerType === "mouse") return; // Fare tiklamasi click uzerinden.
    if (!ciftTikAyarAcik() || ev.isPrimary === false || (ev.touches && ev.touches.length !== 1)) {
        ciftTikDokunma = null;
        ciftTikSifirla();
        return;
    }
    var anahtar = ciftTikAnahtar(this);
    if (!anahtar) { ciftTikDokunma = null; return; }
    var nokta = ciftTikKonum(ev);
    ciftTikSurukleIptal = false;
    ciftTikDokunma = { eleman: this, anahtar: anahtar, elRef: M.taslars, x: nokta.x, y: nokta.y,
        zaman: Date.now(), pointerId: ev.pointerId, hareket: false };
}
function ciftTikHareketEt(e) {
    if (!ciftTikDokunma || ciftTikDokunma.eleman !== this) return;
    var ev = e.originalEvent || e;
    if (ev.pointerId != null && ciftTikDokunma.pointerId != null && ev.pointerId !== ciftTikDokunma.pointerId) return;
    var nokta = ciftTikKonum(ev);
    var dx = nokta.x - ciftTikDokunma.x;
    var dy = nokta.y - ciftTikDokunma.y;
    if (dx * dx + dy * dy > CIFT_TIK_HAREKET * CIFT_TIK_HAREKET) {
        ciftTikDokunma.hareket = true;
        ciftTikSifirla();
    }
}
function ciftTikBitir(e) {
    var ev = e.originalEvent || e;
    if (ev.pointerType === "mouse") return;
    ciftTikSonMobilAt = Date.now(); // Android'in sonradan urettigi click'i sayma.
    var dokunma = ciftTikDokunma;
    if (!dokunma || dokunma.eleman !== this) return;
    if (ev.pointerId != null && dokunma.pointerId != null && ev.pointerId !== dokunma.pointerId) return;
    ciftTikDokunma = null;
    if (dokunma.elRef !== M.taslars || ciftTikSurukleIptal || dokunma.hareket || Date.now() - dokunma.zaman > CIFT_TIK_MAX_BASILI ||
        (ev.touches && ev.touches.length !== 0)) {
        ciftTikSifirla();
        return;
    }
    var nokta = ciftTikKonum(ev);
    var dx = nokta.x - dokunma.x;
    var dy = nokta.y - dokunma.y;
    if (dx * dx + dy * dy > CIFT_TIK_HAREKET * CIFT_TIK_HAREKET) {
        ciftTikSifirla();
        return;
    }
    // Tas yer degistirdiyse iki ayri tasa basildi sayilir.
    if (ciftTikAnahtar(this) !== dokunma.anahtar) { ciftTikSifirla(); return; }
    ciftTikKaydet(dokunma.anahtar);
}
function ciftTikIptal() {
    ciftTikDokunma = null;
    ciftTikSifirla();
}
function ciftTikFareTik(e) {
    // Pointerup/touchend ile islenen dokunma, bazi Android'lerde click de uretir.
    if (Date.now() - ciftTikSonMobilAt < 900) return;
    ciftTikKaydet(ciftTikAnahtar(this));
}
var ciftTikElemanlari = maindiv.find("#OkeyIstakaOrtaKisim").find(".OkeyTasBoyutu")
    .add(maindiv.find("#OkeyTasAlaniAl"))
    .add(maindiv.find("#OkeyTasAlaniCek"));
ciftTikElemanlari.on("click", ciftTikFareTik);
if (window.PointerEvent) {
    ciftTikElemanlari.on("pointerdown", ciftTikBasla)
        .on("pointermove", ciftTikHareketEt)
        .on("pointerup", ciftTikBitir)
        .on("pointercancel", ciftTikIptal);
} else {
    // Eski Android WebView ve iOS surumleri icin TouchEvent destegi.
    ciftTikElemanlari.on("touchstart", ciftTikBasla)
        .on("touchmove", ciftTikHareketEt)
        .on("touchend", ciftTikBitir)
        .on("touchcancel", ciftTikIptal);
}
maindiv.find("#OkeyIstakaOrtaKisim").find(".OkeyTasBoyutu").draggable({
revert:  function(dropped) {
	      $(this).removeClass("OkeySeciliTas");
		  $(this).css("z-index","unset");
		  return true;
 },
activeClass : "OkeySeciliTas",
    distance: ciftTikSuruklemeMesafesi,
	scroll: false,
	revertDuration: 0,
	start: function( event, ui ) {
$(this).data("okeyElRef", M.taslars);
if($(this).hasClass("OkeyTaslarBos"))return false;
 ciftTikSuruklemeBasladi();
 $(this).css("z-index","999");
	}
});
maindiv.find("#OkeyTasAlaniAl").draggable({
revert:  function(dropped) {
	      $(this).removeClass("OkeySeciliTas");
		  $(this).css("z-index","unset");
		  return true;
 },
activeClass : "OkeySeciliTas",
    distance: ciftTikSuruklemeMesafesi,
	scroll: false,
	revertDuration: 0,
	start: function( event, ui ) {
$(this).data("okeyElRef", M.taslars);
if($(this).hasClass("OkeyTaslarBos"))return false;
 ciftTikSuruklemeBasladi();
 $(this).css("z-index","999");
	}
});
maindiv.find("#OkeyTasAlaniCek").draggable({
revert:  function(dropped) {
	      $(this).removeClass("OkeySeciliTas");
		  $(this).css("z-index","unset");
		  $(this).find("#OkeyTasSay").show();
		  return true;
 },
activeClass : "OkeySeciliTas",
    distance: ciftTikSuruklemeMesafesi,
	scroll: false,
	revertDuration: 0,
	start: function( event, ui ) {
$(this).data("okeyElRef", M.taslars);
if($(this).hasClass("OkeyTaslarBos"))return false;
 ciftTikSuruklemeBasladi();
 $(this).css("z-index","999");
 $(this).find("#OkeyTasSay").hide();
	}
});
maindiv.find("#OkeyTasAlaniAt").droppable(
{
hoverClass: "OkeySeciliTas",
drop: function( event, ui ) {
if (mydata.masadata[M.no] !== M || M.P != 1 || ui.draggable.data("okeyElRef") !== M.taslars) return;
var tass = ui.draggable;
var tbid = $(tass).attr("id");
tbid = tbid.replace("Nesne","");
tbid=strInt(tbid);
var tas = M.taslars[tbid];
if (tas == null || !Number.isInteger(Number(tas))) return;
var gdata = { "proto": skomuter , "veri": [{"prm":"OKEY"},{"prm":"TASAT"},{"prm":M.no},{"prm":strC(tas)}]};
ws.send(jsy(gdata));
}
});
maindiv.find("#OkeyTasAlaniCek").droppable(
{
hoverClass: "OkeySeciliTas",
drop: function( event, ui ) {
if (mydata.masadata[M.no] !== M || M.P != 1 || ui.draggable.data("okeyElRef") !== M.taslars) return;
var tass = ui.draggable;
var tbid = $(tass).attr("id");
tbid = tbid.replace("Nesne","");
var taslar = [...M.taslars].filter(function(s){return "undefined" !== typeof s &&  null != s});
var tas = M.taslars[tbid];
if (tas == null || !Number.isInteger(Number(tas))) return;
taslar = taslar.join(" ").trim();
var gdata = { "proto": skomuter , "veri": [{"prm":"OKEY"},{"prm":"BITIR"},{"prm":M.no},{"prm":taslar},{"prm":strC(tas)}]};
ws.send(jsy(gdata));
}
});
maindiv.find("#OkeyTasAlaniGosterge").droppable(
{
hoverClass: "OkeySeciliTas",
drop: function( event, ui ) {
if (mydata.masadata[M.no] !== M || M.P != 1 || ui.draggable.data("okeyElRef") !== M.taslars) return;
var tass = ui.draggable;
var tbid = $(tass).attr("id");
tbid = tbid.replace("Nesne","");
var tas = M.taslars[tbid];
if (tas == null || !Number.isInteger(Number(tas))) return;
var gdata = { "proto": skomuter , "veri": [{"prm":"OKEY"},{"prm":"GOSTERGE"},{"prm":M.no},{"prm":tas}]};
ws.send(jsy(gdata));
}
});
maindiv.find("#OkeyIstakaOrtaKisim").find(".OkeyTasBoyutu").droppable({
    hoverClass: "OkeySeciliTas",
    tolerance: "pointer",
    drop: function(event, ui) {
        if (mydata.masadata[M.no] !== M || M.P != 1 || ui.draggable.data("okeyElRef") !== M.taslars) return;
        var $suruklenen = ui.draggable;
        var $hedef = $(this);
        var kaynakID = $suruklenen.attr("id").replace("Nesne", "");
        var hedefID = $hedef.attr("id").replace("Nesne", "");
        $suruklenen.removeClass("OkeySeciliTas");
        if (kaynakID == "OkeyTasAlaniAl" || kaynakID == "OkeyTasAlaniCek") {
            var komut = (kaynakID == "OkeyTasAlaniAl") ? "TASAL" : "TASCEK";
            var gdata = {
                "proto": skomuter,
                "veri": [{ "prm": "OKEY" }, { "prm": komut }, { "prm": M.no }, { "prm": strC(hedefID) }]
            };
            ws.send(jsy(gdata));
            return false;
        }
        var tbid = strInt(kaynakID);
        var bid = strInt(hedefID);  
        var mtas = M.taslars[tbid];
        if (mtas == null || !Number.isInteger(Number(mtas)) || !Number.isInteger(bid) || bid < 0 || bid >= 30 || tbid === bid) return;
        var masadata = mydata.masadata[M.no];
        var kutuGuncelle = function(index, tasDegeri) {
            var $el = maindiv.find("#Nesne" + index);
            if (tasDegeri === null || typeof tasDegeri === "undefined") {
                $el.css("background-image", "url('" + baseUrlA + "res/okey/tbos.png?ver=" + Mtrv97 + "')")
                   .removeClass("OkeyTaslar")
                   .addClass("OkeyTaslarBos");
                delete M.taslars[index];
            } else {
                var tsUrl = (tasDegeri == masadata.okey || tasDegeri == (masadata.okey + 52)) 
                            ? baseUrlA + "res/okey/tokey.png?ver=" + Mtrv97 
                            : baseUrlA + "res/okey/t" + Ktaslar[tasDegeri] + ".png?ver=" + Mtrv97;
                $el.css("background-image", "url('" + tsUrl + "')")
                   .removeClass("OkeyTaslarBos")
                   .addClass("OkeyTaslar");
                M.taslars[index] = strInt(tasDegeri);
            }
        };
        if (typeof M.taslars[bid] === "undefined" || M.taslars[bid] === null) {
            kutuGuncelle(bid, mtas);
            kutuGuncelle(tbid, null);
        } 
        else {
            var bosid = null;
            var basla = (bid > 14) ? 15 : 0;
            var bitir = (bid > 14) ? 30 : 15;
            for (var a = bid; a < bitir; a++) {
                if (typeof M.taslars[a] === "undefined" || M.taslars[a] === null || a == tbid) { bosid = a; break; }
            }
            if (bosid === null) {
                for (var a = bid; a >= basla; a--) {
                    if (typeof M.taslars[a] === "undefined" || M.taslars[a] === null || a == tbid) { bosid = a; break; }
                }
            }
            if (bosid !== null) {
                if (bosid > bid) {
                    for (var v = bosid; v > bid; v--) kutuGuncelle(v, M.taslars[v - 1]);
                } else {
                    for (var d = bosid; d < bid; d++) kutuGuncelle(d, M.taslars[d + 1]);
                }
                kutuGuncelle(bid, mtas);
                if (M.taslars[tbid] == mtas) {
                    kutuGuncelle(tbid, null);
                }
            }
        }
    }
});
mydata.pencere["masa"+M.no] = maindiv;
$("#AnaTabicerik").append(maindiv);
mydata.tablar["masa"+M.no].find("#TabBaslik").trigger("click");
mydata.masadata[M.no] = M;
mydata.masadata[M.no].maser = new MGS(M.no);
mydata.masadata[M.no].maser.sayac();
}
// PWA: Ana ekran simgesinden acilan uygulama girisini algila.
// Safari/iOS: navigator.standalone; Android/Chromium: display-mode.
function mtrPwaUygulamaGirisi() {
    try {
        if (navigator.standalone === true) return true;
        if (typeof window.matchMedia === "function" &&
            window.matchMedia("(display-mode: standalone)").matches) return true;
    } catch(e) {}
    return false;
}

function soket()
{
var y = void 0;
ws = this;
ws.send = function(data)
{
if(wss.readyState == 1)
{
wss.send(data);	
}
}
ws.close = function(data)
{
if(wss.readyState == 1)
{
wss.close();	
}
}
ws.ping = function()
{
if(wss.readyState == 1)
{
//wss.ping();	
}
}


window.WebSocket && (y = window.WebSocket);
window.MozWebSocket && (y = window.MozWebSocket);
wss = new y("wss://" + sunucuURL + ":" + mydata.odaport);    
wss.maxTimeout = 5 * 1000;
wss.onopen = function()
  {
mydata.sesToken = "";
var bagL = 	window.location.pathname + "?Nick=" + mydata.kull + "&Hash=" + mydata.hash +"&Port="+mydata.odaport+"&OyunTipi="+Tip;
try{
window.history.pushState({}, '', bagL);		  
}
catch(e){}
if(window.self !== window.top)
{
try{	
var bagLF = window.top.location.pathname + "?Port="+mydata.odaport+"&OyunTipi="+Tip;
window.top.history.pushState({}, '', bagLF);
}
catch(e){}

}
var mgs = "0";
var descr = "0";
if(mydata.dkr)descr ="1";
if(mydata.isM){mgs="1"}	
if(device == "Android")mgs="5";  
// PWA uygulama modundaysa Android native uygulama gibi tip=5 bildir.
if (mtrPwaUygulamaGirisi()) mgs="5";
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"USER"},{"prm":"GIRIS"},{"prm":mydata.kull},{"prm":mydata.hash},{"prm":"0"},{"prm":mgs},{"prm":descr},{"prm":mydata.scrW},{"prm":mydata.scrH},{"prm":mydata.W},{"prm":mydata.H},{"prm":mydata.finger},{"prm":"0"}]}));
$("#modalTekrarBaglan").removeClass("show"); 
var tpn = new Date().getTime();	  
 };
wss.onmessage = function (msg) 
 {
msg = msg.data;
msg = JSON.parse(msg);
if("undefined" === typeof msg.veri)return;
var veri = msg.veri;
for(ii=0;ii<veri.length;ii++)
{
var kmt = veri[ii].kmt;    
if(kmt === 'USER') kuser(veri[ii]); 
else if(kmt === 'MASA') kmasa(veri[ii]); 
else if(kmt === 'OKEY') kokey(veri[ii]); 
else if(kmt === 'BATAK')kbatak(veri[ii]);
else if(kmt === 'OYUNTAVLA' && window.MtrTavla)window.MtrTavla.receive(veri[ii]);
else if(kmt === 'OYUNPISTI' && window.MtrPisti)window.MtrPisti.receive(veri[ii]);
else if(kmt === 'OYUN101' && window.Mtr101)window.Mtr101.receive(veri[ii]); 
else if(kmt === 'SUNUCU')ksunucu(veri[ii]);
else if(kmt === 'LOG') klog(veri[ii]);
}
}
wss.onclose = function(data)
{
if(window.Mtr101)window.Mtr101.disconnect();
if(window.MtrPisti)window.MtrPisti.disconnect();
if(window.MtrTavla)window.MtrTavla.disconnect();
turnuvaHazirlikKapat();	
mydata.sesToken = "";
$(".mtr-voice-cancel").trigger("click");
$("#gecismodal").removeClass("show");	
if(mydata.bagli)
{
mydata.bagli = false;
dialogtekrarbaglan(data);    
}
$('#PencereAna #SalonNickler').empty();
$('#PencereAna #SalonMasalar').empty();
window.RadyoDur();
};
wss.onerror = function(data)
{
$("#gecismodal").removeClass("show");	
dialoguyari("Ba�lant� sa�lanamad�.","Hata",function(){location.reload();});
wss.close();
}
};


function jsy(gelen)
{
return JSON.stringify(gelen);    
}
(function () {
  'use strict';
  if (window.TurnuvaEsSecimi) return;
  var sendFn=null, uidFn=null, aktif=0, liste=null, modal=null, toastTimeout=null;
  function escapeHtml(s){return String(s==null?'':s).replace(/[&<>"']/g,function(x){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x];});}
  function ben(){return Number(typeof uidFn==='function'?uidFn():0)||0;}
  function gonder(islem,id){
    if(!sendFn){uyari('E\u015f se\u00e7imi ba\u011flant\u0131s\u0131 kurulmad\u0131. \u0130stemci send fonksiyonunu ba\u011flay\u0131n.');return;}
    var sid=aktif;
    if(!sid){uyari('Turnuva bulunamad\u0131.');return;}
    var paket={proto:'Mtr697',veri:[{prm:'TURNUVAKATIL'},{prm:islem},{prm:String(sid)},{prm:String(id||0)}]};
    try { if (sendFn(paket)===false) uyari('Sunucu ba\u011flant\u0131s\u0131 kapal\u0131.'); }
    catch(err){uyari('E\u015f se\u00e7imi g\u00f6nderilemedi. Yeniden deneyin.');}
  }
  function css(){
    if(document.getElementById('tes-stil'))return;
    var el=document.createElement('style');el.id='tes-stil';
    el.textContent='#tes-modal{position:fixed;inset:0;z-index:19999;background:#07142ab8;display:flex;align-items:center;justify-content:center;padding:12px;font:14px system-ui;color:#1a2b45}' +
    '#tes-modal .tes-card{width:min(490px,96vw);max-height:85vh;overflow:auto;background:#fff;border-radius:17px;padding:18px;box-shadow:0 18px 48px #0005}' +
    '#tes-modal h3{margin:0 0 5px;font-size:20px}#tes-modal p{margin:3px 0 12px;color:#58677d;line-height:1.45}' +
    '#tes-modal .tes-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px}' +
    '#tes-modal .tes-x{border:0;background:#f1f3f7;color:#345;border-radius:8px;padding:7px 11px;cursor:pointer}' +
    '#tes-modal .tes-row{border:1px solid #e7ecf4;border-radius:12px;padding:10px;margin:6px 0;display:flex;align-items:center;justify-content:space-between;gap:10px}' +
    '#tes-modal .tes-btn{border:0;background:#16457d;color:#fff;border-radius:9px;padding:8px 11px;font-weight:600;cursor:pointer;white-space:nowrap}' +
    '#tes-modal .tes-btn:disabled{opacity:.38;cursor:not-allowed}#tes-modal .tes-ghost{background:#edf1f8;color:#18416c}' +
    '#tes-modal .tes-state{color:#61758b;font-size:12px;margin-top:3px}#tes-modal .tes-warn{background:#f6f7fa;border-radius:10px;padding:11px;margin:10px 0}';
    document.head.appendChild(el);
  }
  function uyari(msg){
    if(typeof window.Swal!=='undefined'&&typeof window.Swal.fire==='function'){
      window.Swal.fire({text:String(msg),icon:'info',timer:3500,showConfirmButton:false});return;
    }
    var old=document.getElementById('tes-toast');if(old)old.remove();
    var n=document.createElement('div');n.id='tes-toast';n.textContent=String(msg);
    n.style.cssText='position:fixed;z-index:20005;bottom:70px;right:12px;max-width:320px;padding:11px 14px;background:#182f52;color:#fff;border-radius:10px;box-shadow:0 9px 32px #0004;font:13px system-ui';
    document.body.appendChild(n);clearTimeout(toastTimeout);toastTimeout=setTimeout(function(){n.remove();},3200);
  }
  function hazirla(){
    css();
    if(modal)return;
    modal=document.createElement('div');modal.id='tes-modal';modal.style.display='none';
    modal.innerHTML='<div class="tes-card"><div class="tes-top"><div><h3>Turnuva E\u015fimi Se\u00e7</h3><p>\u0130kinizin de kabul\u00fcyle e\u015finiz sabitlenir. Se\u00e7meyenleri sistem e\u015fle\u015ftirir.</p></div><button class="tes-x" type="button" data-aksiyon="KAPAT">\u2715</button></div><div id="tes-icerik"></div></div>';
    modal.addEventListener('click',function(ev){if(ev.target===modal)modal.style.display='none';});
    modal.addEventListener('click',function(ev){
      var t=ev.target.closest('[data-aksiyon]');if(!t)return;
      var act=t.getAttribute('data-aksiyon'),id=Number(t.getAttribute('data-id'))||0;
      if(act==='KAPAT'){modal.style.display='none';return;}
      if(act==='YENILE'){gonder('ES_LISTE');return;}
      if(act==='ES_SEC'){gonder('ES_SEC',id);return;}
      if(act==='ES_KABUL'||act==='ES_RED'||act==='ES_IPTAL')gonder(act,id);
    });
    document.body.appendChild(modal);
  }
  function render(){
    if(!modal)return;
    var body=modal.querySelector('#tes-icerik');
    if(!liste){body.innerHTML='<p>E\u015f listesi y\u00fckleniyor...</p>';return;}
    var members=liste.uyeler||[], secimler=liste.secimler||[], me=ben();
    var map={};members.forEach(function(x){map[Number(x.uid)]=x;});
    var onayli=secimler.find(function(x){return x.durum==='onayli'&&(Number(x.uid)===me||Number(x.es_uid)===me);});
    var bekleyen=secimler.filter(function(x){return x.durum==='bekliyor'&&Number(x.es_uid)===me;});
    var gonderilmis=secimler.find(function(x){return x.durum==='bekliyor'&&Number(x.uid)===me;});
    var esAdi=function(id){return escapeHtml(map[id]&&map[id].nick||'\u00dcye #'+id);};
    var html='';
    if(onayli){var eid=Number(onayli.uid)===me?Number(onayli.es_uid):Number(onayli.uid);
      html+='<div class="tes-warn"><b>Onayl\u0131 e\u015finiz: '+esAdi(eid)+'</b><p>Bu tak\u0131m turnuva boyunca birlikte devam eder.</p><button class="tes-btn tes-ghost" data-aksiyon="ES_IPTAL">E\u015fi iptal et</button></div>';
    }else{
      if(gonderilmis)html+='<div class="tes-warn">Davet g\u00f6nderildi: <b>'+esAdi(Number(gonderilmis.es_uid))+'</b> (onay bekleniyor) <button class="tes-btn tes-ghost" data-aksiyon="ES_IPTAL">Vazge\u00e7</button></div>';
      bekleyen.forEach(function(x){html+='<div class="tes-row"><div><b>'+esAdi(Number(x.uid))+'</b><div class="tes-state">Sizi e\u015f olarak se\u00e7mek istiyor</div></div><div><button class="tes-btn" data-aksiyon="ES_KABUL" data-id="'+Number(x.uid)+'">Kabul</button> <button class="tes-btn tes-ghost" data-aksiyon="ES_RED" data-id="'+Number(x.uid)+'">Red</button></div></div>';});
      var mesgul=new Set();secimler.filter(function(x){return x.durum==='onayli';}).forEach(function(x){mesgul.add(Number(x.uid));mesgul.add(Number(x.es_uid));});
      html+='<p><b>Turnuvaya kay\u0131tl\u0131 \u00fcyeler</b></p>';
      members.filter(function(x){return Number(x.uid)!==me;}).forEach(function(x){
        var id=Number(x.uid),hazir=!!x.online&&!Number(x.mesgul)&&!mesgul.has(id);
        var durum=!x.online?'\u00c7evrimd\u0131\u015f\u0131':Number(x.mesgul)?'Ba\u015fka masada':mesgul.has(id)?'E\u015fi onayland\u0131':'E\u015f se\u00e7ilebilir';
        html+='<div class="tes-row"><div><b>'+escapeHtml(x.nick)+'</b><div class="tes-state">'+durum+'</div></div><button class="tes-btn" type="button" data-aksiyon="ES_SEC" data-id="'+id+'" '+(hazir?'':'disabled')+'>E\u015f se\u00e7</button></div>';
      });
    }
    html+='<p>Kar\u015f\u0131l\u0131kl\u0131 onaylanmayan davetler tak\u0131m say\u0131lmaz. E\u015fsiz kalan oyuncular\u0131 sistem e\u015fle\u015ftirir.</p><button class="tes-btn tes-ghost" data-aksiyon="YENILE">Listeyi yenile</button>';
    body.innerHTML=html;
  }
  function ac(sid){aktif=Number(sid)||0;if(!aktif){uyari('Ge\u00e7erli turnuva se\u00e7in.');return;}
    hazirla();liste=null;modal.style.display='flex';render();gonder('ES_LISTE');}
  function paket(data){
    if(typeof data==='string'){try{data=JSON.parse(data);}catch(_){return;}}
    if(!data||!Array.isArray(data.veri))return;
    data.veri.forEach(function(e){
      var tip=String(e.altkmt||'');var v=Array.isArray(e.param)?e.param:[];
      var p=v[0];if(!p)return;
      if(tip==='TURNUVAESDAVET'){
        uyari(p.gonderen_nick+' sizi e\u015f olarak se\u00e7mek istiyor.');
        if(!aktif)aktif=Number(p.oturum_id);
        ac(Number(p.oturum_id));return;
      }
      if(tip==='TURNUVAESLISTE'&&Number(p.oturum_id)===aktif){liste=p;render();return;}
      if(tip==='TURNUVAESSONUC'){uyari(p.mesaj||'');if(p.ok&&aktif===Number(p.oturum_id))gonder('ES_LISTE');return;}
      if(tip==='TURNUVAESONAY'){uyari('E\u015finiz onayland\u0131: '+p.es_nick);if(aktif===Number(p.oturum_id))gonder('ES_LISTE');return;}
      if(tip==='TURNUVAESDEGISTI'&&modal&&modal.style.display!=='none'&&aktif===Number(p.oturum_id))gonder('ES_LISTE');
    });
  }
  window.TurnuvaEsSecimi={
      bagla:function(gonderFn,benimUidFn){
      uidFn=benimUidFn;
      if(gonderFn && typeof gonderFn.send==='function'){
        sendFn=function(p){gonderFn.send(JSON.stringify(p));};
        if(gonderFn.addEventListener)gonderFn.addEventListener('message',function(ev){paket(ev.data);});
      }else sendFn=gonderFn;
    },
    ac:ac,paket:paket,kapat:function(){if(modal)modal.style.display='none';}
  };
})();
window.TurnuvaEsSecimi.bagla(function(paket){
  if(typeof wss==='undefined' || !wss || wss.readyState!==1)return false;
  wss.send(jsy(paket));return true;
},function(){return Number(mydata && mydata.lobidata && mydata.lobidata.uid)||0;});

var turnuvaAktifler=[];
var turnuvaKatilimListesi={};
var turnuvaIstekleri={};
var turnuvaBildirimleri={};
var turnuvaDavetlerGosterilen={};
var turnuvaIzleSecili=0;
var turnuvaIzleTimer=null;
function turnuvaOzelBildirim(mesaj,tip){
    turnuvaArayuzKur();
    var alan=$('#trn-toast');
    if(!alan.length){
        alan=$('<div id="trn-toast" class="trn-toast" role="status" aria-live="polite">');
        $('body').append(alan);
    }
    alan.empty();
    $('<b>').text(tip==='bay'?'\u{1f3c6} TUR ATLADINIZ':tip==='sampiyon'?'\u{1f3c6} �AMP�YON':'\u{1f3c6} Turnuva Bildirimi').appendTo(alan);
    $('<p>').text(String(mesaj||'')).appendTo(alan);
    $('<button type="button" class="btn btn-sm btn-light">').text('Turnuva Paneli A�').on('click',function(){
        $('#trn-hizli').trigger('click');alan.removeClass('acik');
    }).appendTo(alan);
    $('<button type="button" class="trn-toast-kapat" aria-label="Kapat">').text('�').on('click',function(){alan.removeClass('acik');}).appendTo(alan);
    alan.addClass('acik');
    clearTimeout(alan.data('timer'));
    alan.data('timer',setTimeout(function(){alan.removeClass('acik');},12000));
}
// Turnuva V8: masa acilmadan once 10 saniyelik eslesme on izlemesi.
// Geri sayim istemcinin kendi saatinden ilerler; kesilen baglanti sonrasi eski
// pencere kalmasin diye temizleyici kullanilir. Masanin acilis karari SUNUCUDA.
var turnuvaHazirlikDurumu=null;
function turnuvaHazirlikKapat(){
    if(turnuvaHazirlikDurumu && turnuvaHazirlikDurumu.timer){
        clearInterval(turnuvaHazirlikDurumu.timer);
    }
    turnuvaHazirlikDurumu=null;
    $('#trn-eslesme-hazirlik').remove();
}
function turnuvaEslesmeHazirlik(item){
    if(!item||!Number(item.eslesme_id))return;
    var kimlik=String(item.oturum_id)+':'+String(item.eslesme_id);
    if(turnuvaHazirlikDurumu && turnuvaHazirlikDurumu.kimlik===kimlik)return;
    turnuvaHazirlikKapat();
    // Stil dosyasini PHP/HTML degistirmeden bir kez yukle.
    if(!document.getElementById('trn-eslesme-v8-css')){
        var link=document.createElement('link');
        link.id='trn-eslesme-v8-css';link.rel='stylesheet';
        link.href='css/turnuva_eslesme_v8.css?v=8';
        document.head.appendChild(link);
    }
    var saniye=Number(item.saniye)||10;
    saniye=Math.min(10,Math.max(1,saniye));
    var bitis=Date.now()+saniye*1000;
    var panel=$('<div id="trn-eslesme-hazirlik" class="trn-v8-cerceve" role="dialog" aria-label="Turnuva eslesmesi">');
    var kutu=$('<div class="trn-v8-kutu">').appendTo(panel);
    $('<div class="trn-v8-ust">').text('\u{1f3c6}  TURNUVA  \u2022  '+Number(item.tur)+'. TUR').appendTo(kutu);
    $('<div class="trn-v8-baslik">').text('Rakibiniz Belirlendi!').appendTo(kutu);
    $('<div class="trn-v8-aciklama">').text('Ma\u00e7 ba\u015flamadan \u00f6nce e\u015fle\u015fmenizi kontrol edin.').appendTo(kutu);
    var eslesme=$('<div class="trn-v8-eslesme">').appendTo(kutu);
    var a=$('<div class="trn-v8-takim">').appendTo(eslesme);
    $('<div class="trn-v8-oyuncu-ikonu">').text('\u265f').appendTo(a);
    $('<div class="trn-v8-takim-baslik">').text('OYUNCU / TAKIM A').appendTo(a);
    $('<div class="trn-v8-nick">').text((item.takim_a||[]).join(' + ')||'Oyuncu').appendTo(a);
    $('<div class="trn-v8-versus">').text('VS').appendTo(eslesme);
    var b=$('<div class="trn-v8-takim">').appendTo(eslesme);
    $('<div class="trn-v8-oyuncu-ikonu">').text('\u265f').appendTo(b);
    $('<div class="trn-v8-takim-baslik">').text('OYUNCU / TAKIM B').appendTo(b);
    $('<div class="trn-v8-nick">').text((item.takim_b||[]).join(' + ')||'Oyuncu').appendTo(b);
    var saya=$('<div class="trn-v8-sayac" aria-live="off">').appendTo(kutu);
    var sayi=$('<span class="trn-v8-sayi">').text(saniye).appendTo(saya);
    $('<span class="trn-v8-birim">').text(' SAN\u0130YE').appendTo(saya);
    var durum=$('<div class="trn-v8-durum">').text('Turnuva masan\u0131z birazdan a\u00e7\u0131lacak.').appendTo(kutu);
    $('<div class="trn-v8-ray"><div class="trn-v8-dolgu"></div></div>').appendTo(kutu);
    $('<div class="trn-v8-uyari">').text('\u26a0 Ba\u015fka bir masadaysan\u0131z l\u00fctfen \u015fimdi \u00e7\u0131k\u0131n!').appendTo(kutu);
    $('<div class="trn-v8-dipnot">').text('E\u015fle\u015fmeniz haz\u0131r. '+saniye+' saniye sonra uygun oyuncular otomatik masalar\u0131na al\u0131nacak.').appendTo(kutu);
    var kucult=$('<button type="button" class="trn-v8-kucult">').text('Ba\u015fka masaday\u0131m, \u00e7\u0131kaca\u011f\u0131m').appendTo(kutu);
    kucult.on('click',function(){panel.addClass('trn-v8-mini');});
    var ac=$('<button type="button" class="trn-v8-ac">').text('E\u015fle\u015fme ekran\u0131n\u0131 a\u00e7').appendTo(kutu);
    ac.on('click',function(){panel.removeClass('trn-v8-mini');});
    $('body').append(panel);
    turnuvaHazirlikDurumu={kimlik:kimlik,bitis:bitis,timer:null};
    var yenile=function(){
        if(!turnuvaHazirlikDurumu||turnuvaHazirlikDurumu.kimlik!==kimlik)return;
        var kalan=Math.max(0,Math.ceil((bitis-Date.now())/1000));
        sayi.text(kalan);
        panel.find('.trn-v8-dolgu').css('width',(100*kalan/saniye)+'%');
        if(kalan===0){turnuvaHazirlikKapat();}
    };
    turnuvaHazirlikDurumu.timer=setInterval(yenile,150);
    yenile();
}

function turnuvaGirisDavet(item){
    if(!item||!Number(item.oturum_id)||turnuvaDavetlerGosterilen[item.oturum_id])return;
    turnuvaDavetlerGosterilen[item.oturum_id]=true;
    setTimeout(function(){
        if(!turnuvaAktifler.some(function(t){return Number(t.oturum_id)===Number(item.oturum_id)&&t.durum==='kayit'&&!Number(t.katildim);})){return;}
        dialogonay('\u{1f3c6} <b>'+ $('<div>').text(String(item.ad||'Turnuva')).html()+'</b> turnuvas� ba�lamak �zere. Kat�lmak ister misiniz?',
            'Turnuva Daveti',function(){
                if(!turnuvaSoketGonder('KATIL',item.oturum_id)){
                    turnuvaOzelBildirim('Ba�lant� kurulamad�, tekrar deneyin.','hata');return;
                }
                turnuvaIstekleri[Number(item.oturum_id)]=true;
                $('#trn-hizli').trigger('click');
            });
    },900);
}
function turnuvaSoketGonder(alt,oturumId){
    if(!wss || wss.readyState!==1)return false;
    var prm=[{prm:'TURNUVAKATIL'},{prm:alt}];
    if(oturumId!==undefined)prm.push({prm:oturumId});
    try{wss.send(jsy({proto:skomuter,veri:prm}));return true;}
    catch(e){return false;}
}
function turnuvaUyari(oturumId,metin,hata){
    var item=turnuvaAktifler.find(function(t){return Number(t.oturum_id)===Number(oturumId);});
    if(!item)return;
    turnuvaBildirimleri[oturumId]={metin:String(metin||''),hata:!!hata};
    $('#trn-uyari-'+oturumId).text(metin||'').toggleClass('trn-hata',!!hata).toggleClass('trn-basarili',!hata).toggle(!!metin);
}
function turnuvaArayuzKur(){
    if(!modulAcik('TRN')||$('#trn-hizli').length)return;
    $("#AnaUstPanelExt").append('<div class="DivOrtala" style="float:right;margin-right:10px;"><button id="trn-hizli" type="button" class="trn-hizli" style="display:none">\u{1F3C6} Turnuva <span id="trn-sayi"></span></button></div>'+
        '<div id="trn-golge" class="trn-golge"></div><section id="trn-katilim-panel" class="trn-katilim-panel" role="dialog" aria-modal="true" aria-label="Turnuva kat�l�m�">'+
        '<div class="trn-katilim-head"><div><b>\u{1F3C6} Turnuva Paneli</b><small>Kat�l�m � Kar��la�malar � Turlar</small></div><button id="trn-kapat" class="btn-close" title="Kapat"></button></div>'+
        '<div id="trn-katilim-icerik" class="trn-katilim-icerik"></div></section>');
    function kapa(){$('#trn-golge,#trn-katilim-panel').removeClass('acik');}
    $('#trn-hizli').on('click',function(){
        $('#trn-golge,#trn-katilim-panel').addClass('acik');
        if(!turnuvaSoketGonder('LISTE')){
            $('#trn-katilim-icerik').prepend($('<div class="trn-uyari trn-hata">').text('Sunucu ba�lant�s� yok. Yeniden ba�lan�nca deneyin.'));
        }
    });
    $('#trn-kapat,#trn-golge').on('click',kapa);
}
function turnuvaKatilimcilariGoster(oturumId){
    var div=$('#trn-uye-'+oturumId).empty();
    if(!div.length)return;
    var liste=turnuvaKatilimListesi[oturumId];
    if(!Array.isArray(liste)){
        $('<div class="trn-bos">').text('Kat�l�mc�lar y�kleniyor...').appendTo(div);return;
    }
    if(!liste.length){$('<div class="trn-bos">').text('Hen�z kimse kat�lmad�.').appendTo(div);return;}
    liste.forEach(function(u,i){
        var satir=$('<div class="trn-uye">');
        $('<span class="trn-uye-sira">').text((i+1)+'.').appendTo(satir);
        $('<span class="trn-uye-adi">').text(u.nick||'�ye').appendTo(satir);
        if(u.durum&&u.durum!=='kayit'){
            var durum={devam:'Turda',elendi:'Elendi',sampiyon:'�ampiyon',ikinci:'2.',ucuncu:'3.',yedek:'Yedek',gelmedi:'Gelmedi'};
            $('<span class="trn-uye-durum">').text(durum[u.durum]||u.durum).appendTo(satir);
        }
        div.append(satir);
    });
}
function turnuvaListeGoster(liste){
    turnuvaAktifler=Array.isArray(liste)?liste:[];
    turnuvaArayuzKur();
    if(!$('#trn-hizli').length)return;
    $('#trn-hizli').toggle(!!turnuvaAktifler.length);
    $('#trn-sayi').text(turnuvaAktifler.length?'('+turnuvaAktifler.length+')':'');
    var alan=$('#trn-katilim-icerik').empty();
    if(!turnuvaAktifler.length){alan.text('�u an kat�l�ma a��k veya devam eden turnuva yok.');return;}
    turnuvaAktifler.forEach(function(t){
        var kayit=t.durum==='kayit';
        var id=Number(t.oturum_id);
        var card=$('<article class="trn-katilim-kart">');
        $('<div class="trn-katilim-baslik">').text(t.ad).appendTo(card);
        $('<div class="trn-katilim-meta">').text(t.baslama+' � '+(t.oyuntipi==='TAV'?'Tavla':t.oyuntipi==='PST'?'Pi\u015fti':t.oyuntipi==='ALL'?'Eski rastgele program':t.oyuntipi==='101'?'101 Okey':t.oyuntipi==='BTK'?'Batak':'Okey')).appendTo(card);
        $('<div class="trn-katilim-meta">').text(kayit?('Kay�t a��k � '+t.katilimci+'/'+t.max_katilimci+' kat�l�mc�'):('Turnuva s�r�yor � '+t.tur+'. tur')).appendTo(card);
        var buttons=$('<div class="trn-dugmeler">').appendTo(card);
        var btn=$('<button type="button" class="btn btn-primary btn-sm">').text(t.katildim?'\u2713 Kat�ld�n�z':kayit?'Turnuvaya Kat�l':'Turnuva ba�lam�� durumda');
        btn.prop('disabled',!kayit||!!t.katildim||!!turnuvaIstekleri[id]);
        if(turnuvaIstekleri[id])btn.text('Kaydediliyor...');
        btn.on('click',function(){
            if(turnuvaIstekleri[id])return;
            if(!turnuvaSoketGonder('KATIL',id)){
                turnuvaUyari(id,'Sunucu ba�lant�s� yok. L�tfen yeniden deneyin.',true);return;
            }
            turnuvaIstekleri[id]=true;
            btn.prop('disabled',true).text('Kaydediliyor...');
            turnuvaUyari(id,'Kat�l�m iste�i g�nderildi...',false);
            setTimeout(function(){
                if(turnuvaIstekleri[id]){
                    delete turnuvaIstekleri[id];
                    turnuvaUyari(id,'Sunucudan yan�t al�namad�. Yeniden deneyin.',true);
                    turnuvaListeGoster(turnuvaAktifler);
                }
            },10000);
        });
        buttons.append(btn);
		if(kayit && Number(t.esli)===1 && Number(t.katildim)>0 && window.TurnuvaEsSecimi){
            var esButon=$('<button type="button" class="btn btn-outline-primary btn-sm">').text('\u{1F91D} Esimi Sec');
            esButon.on('click',function(){
                $('#trn-golge,#trn-katilim-panel').removeClass('acik');
                window.TurnuvaEsSecimi.ac(id);
            });
            buttons.append(esButon);
        }
        if(t.masa&&t.yer!=null){
            var geri=$('<button type="button" class="btn btn-success btn-sm">').text('Masaya D�n');
            geri.on('click',function(){
                if(!wss||wss.readyState!==1){turnuvaUyari(id,'Ba�lant� kesildi.',true);return;}
                wss.send(jsy({proto:skomuter,veri:[{prm:'MASA'},{prm:'OTUR'},{prm:t.masa},{prm:t.yer}]}));
                $('#trn-golge,#trn-katilim-panel').removeClass('acik');
            });
            buttons.append(geri);
        }
        var uyari=turnuvaBildirimleri[id];
        $('<div class="trn-uyari" id="trn-uyari-'+id+'" role="status">').text(uyari?uyari.metin:'')
            .toggleClass('trn-hata',!!(uyari&&uyari.hata)).toggleClass('trn-basarili',!!(uyari&&!uyari.hata))
            .toggle(!!(uyari&&uyari.metin)).appendTo(card);
        var listHead=$('<div class="trn-liste-baslik">').appendTo(card);
        $('<span>').text('Kat�l�mc�lar').appendTo(listHead);
        $('<span>').text((Array.isArray(turnuvaKatilimListesi[id])?turnuvaKatilimListesi[id].length:Number(t.katilimci)||0)+' ki�i').appendTo(listHead);
        $('<div class="trn-uyeler" id="trn-uye-'+id+'">').appendTo(card);
        alan.append(card);
        turnuvaKatilimcilariGoster(id);
    });
}
function turnuvaLobiMesaj(mesaj){
    turnuvaArayuzKur();
    var div=$(mydata.pencere['lobi0']).find('#SalonYaziTahtasi');
    if(div.length){var item=$('<div class="RenkEtkinlikMesaj Yazilar OrtaFont trn-mesaj">');item.text('*** [\u{1F3C6} Turnuva] : '+String(mesaj||''));div.append(item);lobiscrl();}
}

function ksunucu(gelen)
{
var akmt = gelen.altkmt; 
var bilgi = gelen.param;
if(akmt==='NICKDEGTALEPBILDIRIM'||akmt==='NICKDEGTALEPLISTE'||akmt==='NICKDEGTALEPSONUC'||akmt==='NICKDEGTALEPDURUM'){nickTalepAl(akmt,bilgi);return;}
if(window.TurnuvaEsSecimi)window.TurnuvaEsSecimi.paket({veri:[gelen]});
if(akmt==='TURNUVAESLESMEHAZIRLIK'){(bilgi||[]).forEach(turnuvaEslesmeHazirlik);return;}
if(akmt==='TURNUVADURUM'){turnuvaListeGoster(bilgi);return;}
if(akmt==='TURNUVADAVET'){(bilgi||[]).forEach(turnuvaGirisDavet);return;}
if(akmt==='TURNUVABILDIRIM'){
    (bilgi||[]).forEach(function(item){turnuvaOzelBildirim(item.mesaj,item.tip);});return;
}
if(akmt==='TURNUVAOLAY'){
    var item=(bilgi||[])[0];
    if(item&&Number(item.oturum_id) && $('#turnuvaayar').is(':visible') && turnuvaIzleSecili){
        clearTimeout(turnuvaIzleTimer);
        turnuvaIzleTimer=setTimeout(function(){
            if($('#tr_liste').val()===String(turnuvaIzleSecili)){
                wss.send(jsy({proto:skomuter,veri:[{prm:'YETKI'},{prm:'TURNUVAAYAR'},{prm:'IZLE'},{prm:turnuvaIzleSecili}]}));
            }
        },500);
    }
    return;
}
if(akmt==='TURNUVAIZLE'){
    var data=(bilgi||[])[0]||{};
    if(Number(data.turnuva_id)!==Number(turnuvaIzleSecili))return;
    var panel=$('#turnuvaayar');
    var durum=data.oturum||{};
    panel.find('#tr_izle_ozet').text(data.oturum ?
        'Oturum #'+durum.id+' \u{2022} '+durum.durum+' \u{2022} '+durum.tur+'. tur \u{2022} '+durum.baslama :
        'Hen�z turnuva oturumu a��lmad�.');
    var ms=panel.find('#tr_izle_eslesme').empty();
    (data.eslesmeler||[]).forEach(function(e){
        var macSatiri=$('<div class="trn-izle-mac">').text(e.tur+'. tur \u{2022} '+(e.masa_no?'Masa #'+e.masa_no+' \u{2022} ':'')+
           (e.a||'?')+' / '+(e.b||'BAY')+' \u{2022} '+e.durum+(e.kazanan?' \u{2022} Kazanan: '+e.kazanan:'')).appendTo(ms);
        if(e.durum==='oynaniyor'&&Number(e.masa_no)>0&&Number(mydata.lobidata?.yetkis)>=2){
            $('<button type="button" class="butonMavi butonText" style="margin-left:6px;padding:2px 8px">').text('\u0130zle').on('click',function(){
                if(Number(mydata.lobidata?.yetkis)<2||typeof wss==='undefined'||!wss||wss.readyState!==1)return;
                ws.send(jsy({proto:skomuter,veri:[{prm:'MASA'},{prm:'IZLE'},{prm:e.masa_no},{prm:'3'}]}));
            }).appendTo(macSatiri);
        }
    });
    if(!ms.children().length)ms.text('Hen�z e�le�me yok.');
    var ev=panel.find('#tr_izle_olay').empty();
    (data.olaylar||[]).forEach(function(e){
        $('<div class="trn-izle-olay">').text('['+e.saat+'] '+e.mesaj).appendTo(ev);
    });
    if(!ev.children().length)ev.text('Hen�z kay�tl� olay yok.');
    return;
}
if(akmt==='TURNUVAKATILCILAR'){
    (bilgi||[]).forEach(function(item){
        var id=Number(item.oturum_id);
        turnuvaKatilimListesi[id]=Array.isArray(item.katilimcilar)?item.katilimcilar:[];
        turnuvaKatilimcilariGoster(id);
        var l=$('#trn-uye-'+id).closest('.trn-katilim-kart').find('.trn-liste-baslik span:last');
        l.text(turnuvaKatilimListesi[id].length+' ki�i');
    });
    return;
}
if(akmt==='TURNUVAKATILCI'){
    (bilgi||[]).forEach(function(u){
        var id=Number(u.oturum_id);
        if(!Array.isArray(turnuvaKatilimListesi[id]))return;
        if(!turnuvaKatilimListesi[id].some(function(x){return Number(x.uid)===Number(u.uid);})){turnuvaKatilimListesi[id].push({uid:u.uid,nick:u.nick,durum:'kayit'});}
        turnuvaKatilimcilariGoster(id);
        $('#trn-uye-'+id).closest('.trn-katilim-kart').find('.trn-liste-baslik span:last').text(turnuvaKatilimListesi[id].length+' ki�i');
    });
    return;
}
if(akmt==='TURNUVAKATILSONUC'){
    (bilgi||[]).forEach(function(r){
        var id=Number(r.oturum_id);
        delete turnuvaIstekleri[id];
        if(r.ok){turnuvaBildirimleri[id]={metin:r.mesaj||'Turnuvaya kat�ld�n�z.',hata:false};
            turnuvaAktifler.forEach(function(t){if(Number(t.oturum_id)===id)t.katildim=1;});
        }else{turnuvaBildirimleri[id]={metin:r.mesaj||'Kat�l�m ba�ar�s�z.',hata:true};}
    });
    turnuvaListeGoster(turnuvaAktifler);
    return;
}
if(akmt==='TURNUVAMSG'){turnuvaLobiMesaj(bilgi?.[0]?.mesaj||'');return;}


if(akmt==='TURNUVABILGILERINIAL') {
    const liste=$('#turnuvaayar #tr_liste'), selected=liste.val();
    liste.empty();
    const durumlar={kayit:'Kat�l�m A��k',oynaniyor:'Devam Ediyor',bitti:'Tamamland�',iptal:'�ptal'};
    bilgi.forEach(t=>{
        const durum=t.oturum?durumlar[t.oturum.durum]:'Programl�';
        const gunler=Number(t.gunler)>0?' � Haftal�k':' � Tek Sefer';
        const opt=$('<option>').val(t.id).text('#'+t.id+' '+t.ad+' � '+t.baslangic_saati+gunler+' � '+(durum||'Programl�'));
        opt.data('turnuva',t);liste.append(opt);
    });
    if(selected)liste.val(selected);
    return;
}

if(akmt=="GENELTEMIZLE")
{
P= bilgi[0];
if(mydata.lobidata.yetkis<2)$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").html("");
var htm = "*** Sohbet "+P.kim+" taraf�ndan, temizlendi.";
var html = '<div class="RenkSohbetTemizlendi Yazilar OrtaFont">'+htm+'</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();
}
if(akmt=="GENELMSGDURUMU")
{
P= bilgi[0];
if(P.durum ==1) kpt= "a��ld�.";
if(P.durum ==0) kpt= "kapat�ld�.";
var htm = "*** Sohbet "+P.kim+" taraf�ndan, "+kpt;
var html = '<div class="RenkSohbetAcildiKapatildi Yazilar OrtaFont">'+htm+'</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();
}
if(akmt=="GIRCIKGOSTER")
{
P= bilgi[0];
if(P.ayar ==1) kpt= "a��ld�.";
if(P.ayar ==0) kpt= "kapat�ld�.";
var htm = "*** Giri� ��k�� G�sterimi "+P.kim+" taraf�ndan, "+kpt;
var html = '<div class="RenkSohbetAcildiKapatildi Yazilar OrtaFont">'+htm+'</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();
mydata.lobidata.gircikgos = strInt(P.ayar);
}
if(akmt=="DUELLOAYAR")
{
P= bilgi[0];
mydata.lobidata.duedrm = P.duedrm;
mydata.lobidata.dueses = P.dueses;
mydata.lobidata.dueuyar = P.dueuyar;
}
if(akmt=="RESIMAYAR")
{
P= bilgi[0];
mydata.lobidata.rgl = P.rgl;
mydata.lobidata.rgm = P.rgm;
mydata.lobidata.rgo = P.rgo;
mydata.lobidata.rgp = P.rgp;
}
if(akmt=="ISLEMYAPMAMASURESI")
{
var odiv="<table style='width:100%'>";
P= bilgi[0];
var odiv = "<table>";
odiv+= "<tr><td><b>S�re :&nbsp </b></td><td style='vertical-align:middle'> "+P.sure+"</td><tr></table>";
var d = {"baslik":nduzelt(P.kull)+" ��lem Yapmama S�resi","icerik":odiv};
window.DialogGoster(d,{"yazi":"Tamam","islev":function(){$("#extramodal").find("#DlgButonKapat").click();}})
return;
}

if(akmt=="SURESIYKLSNYTK" || akmt=="SURESIYKLSNYTKSLN")
{
if(bilgi.length>0)
{	
var html = '<div class="RenkAdminSuresiGecenHdr Yazilar OrtaFont">*** S�resi Yakla�an Yetkililer</div>';

bilgi.forEach(function(item)
{
if(item.odaport == mydata.odaportu || item.odaportu == "0")
{

html+= '<div class="RenkAdminSuresiGecenStr Yazilar OrtaFont">'+item.nick+' '+item.bitisstr  +'</div>';
}	
});
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();	
}
return;
}
if(akmt=="SURESIGECENYTK" || akmt=="SURESIGECENYTKSLN")
{
if(bilgi.length>0)
{	
var html = '<div class="RenkAdminSuresiGecenHdr Yazilar OrtaFont">*** S�resi Ge�en Yetkililer</div>';

bilgi.forEach(function(item)
{
if(item.odaport == mydata.odaportu || item.odaportu == "0")
{

html+= '<div class="RenkAdminSuresiGecenStr Yazilar OrtaFont">'+item.nick+' '+item.bitisstr  +'</div>';
}	
});
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();	
}
return;
}



if(akmt=="KULLTARAYICIBILGI")
{
var odiv="<table style='width:100%'>";
P= bilgi[0];
var odiv = "<table><tr style='border:1px dashed;'><td><b>UserAgent : </b></td><td style='vertical-align:middle'>"+P.ua+"</td><tr>";
var dkn = "Hay�r";
if (P.dkn != "0") dkn = "Evet";
odiv+= "<tr style='border:1px dashed;'><td><b>Dokunmatik Ekran : </b></td><td style='vertical-align:middle'>"+dkn+"</td><tr>";
odiv+= "<tr style='border:1px dashed;'><td><b>Ana Ekran : </b></td><td>"+P.sw+"x"+P.sh+"</td><tr>";
odiv+= "<tr style='border:1px dashed;'><td><b>Kullan�lan Ekran : </b></td><td style='vertical-align:middle'>"+P.w+"x"+P.h+"</td><tr></table>";
var d = {"baslik":nduzelt(P.kull)+" Taray�c� bilgileri","icerik":odiv};
window.DialogGoster(d,{"yazi":"Tamam","islev":function(){$("#extramodal").find("#DlgButonKapat").click();}})
return;
}
if(akmt=="GIRISZAMANI")
{
var odiv="<table style='width:100%'>";
P= bilgi[0];
var odiv = "<table>";
odiv+= "<tr><td><b>S�re :&nbsp </b></td><td style='vertical-align:middle'> "+P.sure+"</td><tr></table>";
var d = {"baslik":nduzelt(P.kull)+" Sunucuya Giri� Zaman�","icerik":odiv};
window.DialogGoster(d,{"yazi":"Tamam","islev":function(){$("#extramodal").find("#DlgButonKapat").click();}})
return;
}
if(akmt=="AYNIIPGOSTER")
{
var odiv="<table atyle='width:100%'>";
for(i=0;i<bilgi.length;i++)
{
if("undefined" !== typeof bilgi[i].toplam && bilgi[i].toplam =="0") odiv+= "<tr><td>Ayn� IP de kay�tl� kullan�c� bulunamad�.</td><tr>";	
if("undefined" !== typeof bilgi[i].nick && bilgi[i].nick !="") odiv+= "<tr><td>"+bilgi[i].nick+"</td><tr>";
if("undefined" !== typeof bilgi[i].toplam && bilgi[i].toplam !="") odiv+= "<tr><td><b>Toplam : </b>"+bilgi[i].toplam+"</td><tr>";
}
odiv+="</table>";
var d = {"baslik":"Ayn� IP ye sahip kullan�c�lar","icerik":odiv};
window.DialogGoster(d,{"yazi":"Tamam","islev":function(){$("#extramodal").find("#DlgButonKapat").click();}})
return;
}
if(akmt=="KULLIPADRESI")
{
dialoguyari(bilgi[0].kull+" kullan�c�s�n, IP adresi : "+bilgi[0].ip,"Bilgi",null);	
return;
}
if(akmt=="KULLPREMEKLENDI")
{
dialoguyari(bilgi[0].kull+" kullan�c�s�na, Gold �yelik eklendi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null !== sonkomut && "" != sonkomut)ws.send(jsy(sonkomut));
return;
}
if(akmt=="KULLPREMSILINDI")
{
dialoguyari(bilgi[0].kull+" kullan�c�s�n�n, Gold �yeli�i silindi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null !== sonkomut && "" != sonkomut)ws.send(jsy(sonkomut));
return;
}
if(akmt=="KULLPREMDUZENLENDI")
{
dialoguyari(bilgi[0].kull+" kullan�c�s�n�n, Gold �yeli�i G�ncellendi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null !== sonkomut && "" != sonkomut)ws.send(jsy(sonkomut));
return;
}
if(akmt=="KULLSUSTUREKLENDI")
{
dialoguyari(bilgi[0].kull+" kullan�c�s�na, ba�ar�l� �ekilde sustur eklendi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null != sonkomut)
{
$("#AdminAltKisim").find("#adminsusturislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminsusturislem").find("fieldset").first().show();
ws.send(jsy(sonkomut));	
}
return;
}
if(akmt=="SPAMDUZENLENDI")
{
dialoguyari(bilgi[0].maske+" spam� ba�ar�l� �ekilde d�zenllendi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null != sonkomut)
{
$("#AdminAltKisim").find("#adminspamislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminspamislem").find("fieldset").first().show();
ws.send(jsy(sonkomut));	
}
return;
}
if(akmt=="SPAMEKLENDI")
{
dialoguyari(bilgi[0].maske+" spam� ba�ar�l� �ekilde eklendi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null != sonkomut)
{
$("#AdminAltKisim").find("#adminspamislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminspamislem").find("fieldset").first().show();
ws.send(jsy(sonkomut));	
}
return;
}
if(akmt=="SPAMSILINDI")
{
dialoguyari(bilgi[0].maske+" spam� ba�ar�l� �ekilde silindi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null != sonkomut)
{
$("#AdminAltKisim").find("#adminspamislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminspamislem").find("fieldset").first().show();
ws.send(jsy(sonkomut));	
}
return;
}
if(akmt=="FORBIDLISTESI")
{
var bop = $("#AdminAltKisim").find("#adminforbidislem");
bop.find("#forbidlistesix").empty();
adminx = bilgi;
blist=null;
$("#AdminAltKisim").find("#formforbidekle").hide();
bop.find("#sayinesne b").html(adminx.length);
for(i=0;i<adminx.length;i++)
{
bop.find("#forbidlistesix").append('<option value="'+i+'" style="text-align: left;">'+adminx[i].maske+' ('+adminx[i].sebep+')</option>');
}	
return;
}
if(akmt=="FORBIDDUZENLENDI")
{
dialoguyari(bilgi[0].maske+" forbid ba�ar�l� �ekilde d�zenllendi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null != sonkomut)
{
$("#AdminAltKisim").find("#adminforbidislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminforbidislem").find("fieldset").first().show();
ws.send(jsy(sonkomut));	
}
return;
}
if(akmt=="FORBIDEKLENDI")
{
dialoguyari(bilgi[0].maske+" forbid ba�ar�l� �ekilde eklendi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null != sonkomut)
{
$("#AdminAltKisim").find("#adminforbidislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminforbidislem").find("fieldset").first().show();
ws.send(jsy(sonkomut));	
}
return;
}
if(akmt=="FORBIDSILINDI")
{
dialoguyari(bilgi[0].maske+" forbid ba�ar�l� �ekilde silindi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null != sonkomut)
{
$("#AdminAltKisim").find("#adminforbidislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminforbidislem").find("fieldset").first().show();
ws.send(jsy(sonkomut));	
}
return;
}
if(akmt=="DBYENIDENYUKLENDI")
{
var htm = '<div class="Secilebilir" style="text-align: left;">Odan�n dbleri yeniden y�klendi.<div></div></div>';
htm+= '<div class="Secilebilir" style="text-align: left;"><hr><div></div></div>';
$("#admindigerislem").find("#ciktitxt").append(htm);
var sacik = $("#admindigerislem").find("#ScrollKaydir");
var tahta = $("#admindigerislem").find("#ciktitxt");
if(sacik.is(':checked'))
{
tahta.animate({
scrollTop: tahta.get(0).scrollHeight
}, 0);	
}
return;
}
if(akmt=="CONFYENIDENYUKLENDI")
{
var htm = '<div class="Secilebilir" style="text-align: left;">Odan�n configleri yeniden y�klendi.<div></div></div>';
htm+= '<div class="Secilebilir" style="text-align: left;"><hr><div></div></div>';
$("#admindigerislem").find("#ciktitxt").append(htm);
var sacik = $("#admindigerislem").find("#ScrollKaydir");
var tahta = $("#admindigerislem").find("#ciktitxt");
if(sacik.is(':checked'))
{
tahta.animate({
scrollTop: tahta.get(0).scrollHeight
}, 0);	
}
return;
}
if(akmt=="CLONETARA")
{
var htm = 	'<div class="Secilebilir" style="text-align: left;">*** Clonelar Listeleniyor...<div></div></div>';
bilgi.forEach(function(item,index)	
{
htm+= 	`<div class="Secilebilir" style="text-align: left;">${index+1} ${item.ip} (${item.toplam}) ${item.nickler}<div></div></div>`;
});	
htm+= 	'<div class="Secilebilir" style="text-align: left;">*** Clone Listeleme tamamland�...<div></div></div>';
htm+= '<div class="Secilebilir" style="text-align: left;"><hr><div></div></div>';
$("#admindigerislem").find("#ciktitxt").append(htm);
var sacik = $("#admindigerislem").find("#ScrollKaydir");
var tahta = $("#admindigerislem").find("#ciktitxt");
if(sacik.is(':checked'))
{
tahta.animate({
scrollTop: tahta.get(0).scrollHeight
}, 0);
}	

return;
}
if(akmt=="IZINBILGILERINIAL")
{
var P = bilgi[0];
var pzn = P.izn;
pzn = pzn.split(" ").join("\n");
var btv = $("#adminizinislem").find("#izinliste");
btv.val(pzn);
return;
}
if(akmt=="FLOODBILGILERINIAL")
{
var P = bilgi[0];
Object.keys(P).forEach(function(key, index) {
var k = key;
k = k.replace("1","k1")
k = k.replace("2","k2")
k = k.replace("3","k3")
$("#adminfldislem").find("#"+k).val(P[key]);
});
return;
}
if(akmt=="ISMARLABILGILERINIAL")
{
var bop = $("#AdminAltKisim").find("#adminismrlislem");
bop.find("#ismarlalistesix").empty();
adminx = bilgi;
blist=null;
$("#AdminAltKisim").find("#formismarladuzenle").hide();
for(i=0;i<25;i++)
{
var bis = window.AyarIsmarlaListe[i][1];
bop.find("#ismarlalistesix").append('<option value="'+i+'" style="text-align: left;">'+bis+' ('+(i+1)+')</option>');
}	
return;
}
if(akmt=="RESIMBILGILERINIAL")
{
var P = bilgi[0];
Object.keys(P).forEach(function(key, index) {
var k = key;
$("#resimayar").find("#"+k).val(P[key]);
});
return;
}
if(akmt=="ISMARLABILGITEKIL")
{
P = bilgi[0];
$("#ismarlalp").val(P.l);
$("#ismarlalnp").val(P.ln);
$("#ismarlamp").val(P.m);
$("#ismarlamnp").val(P.mn);
$("#ismarlaop").val(P.o);
return;
}
if(akmt=="OKEYBILGILERINIAL")
{
P = bilgi[0];
$("#masapuanlarok").val(P.masapuanlar);
$("#masaduellopuanlariok").val(P.duellopuanlar);
$("#tasatimsure").val(P.tasatimsure);
$("#tasatimsure_fast").val(P.hizlimasasn == null ? Math.max(1,Number(P.tasatimsure)-10) : P.hizlimasasn);
$("#tasatimsure_slow").val(P.yavasmasasn == null ? Number(P.tasatimsure)+10 : P.yavasmasasn);
$("#rakiptaskoruma").val(P.rakiptaskoruma);
$("#ipkorumaes").val(P.ipkorumaes);
$("#eslibotkoruma").val(P.eslibotkoruma);
$("#otorand").val(P.otorand);
$("#otorandbot").val(P.otorandbot);
$("#botlaraokeydagit").val(P.botlaraokeydagit);
$("#otomasakackez").val(P.otomasakackez);
$("#otomasaneyap").val(P.otomasaneyap);
$("#rastgelealg").val(P.rastgelealg);
$("#jokeroyun").val(P.jokeroyun);
return;
}
if(akmt=="DUELLOBILGILERINIAL")
{
var adiv = 	$("#duelloayar");
P = bilgi[0];
adiv.find("#duellosistemi").val(P.durum);
adiv.find("#mindpuan").val(P.mindpuan);
adiv.find("#ikikatgold").val(P.ikikatgold);
adiv.find("#ikikatyonetici").val(P.ikikatyonetici);
adiv.find("#giristeuyar").val(P.giristeuyar);
adiv.find("#obsescal").val(P.obsescal);
adiv.find("#otorand").val(P.otorand);
adiv.find("#otorandbot").val(P.otorandbot);

return;
}
if(akmt=="BATAKBILGILERINIAL")
{
P = bilgi[0];
$("#masapuanlarbt").val(P.masapuanlarbt);
$("#masaduellopuanlaribt").val(P.duellopuanlar);
$("#kartatimsure").val(P.kartatimsure);
$("#kartatimsure_fast").val(P.hizlimasasn == null ? Math.max(1,Number(P.kartatimsure)-10) : P.hizlimasasn);
$("#kartatimsure_slow").val(P.yavasmasasn == null ? Number(P.kartatimsure)+10 : P.yavasmasasn);
$("#alirsecimsn").val(P.alirsecimsn);
$("#kozsecimsn").val(P.kozsecimsn);
$("#botkozsoyle").val(P.botkozsoyle);
$("#otokozseconc").val(P.otokozseconc);
$("#elalmazyanayari").val(P.elalmazyanayari);
$("#ipkoruma").val(P.ipkoruma);
$("#batakpuankatsayi").val(P.batakpuankatsayi);
$("#jokeroyun").val(P.jokeroyun);
return;
}
if(akmt=="OYUNBILGILERINIAL")
{
var P = bilgi[0];
Object.keys(P).forEach(function(key, index) {
var k = key;
$("#adminoynislem").find("#"+k).val(P[key]);
});
return;
}
if(akmt=="SMTPBILGILERINIAL")
{
var P = bilgi[0];
Object.keys(P).forEach(function(key, index) {
var k = key;
$("#smtpislem").find("#"+k).val(P[key]);
});
return;
}
if(akmt=="SERVERBILGILERINIAL")
{
var P = bilgi[0];
Object.keys(P).forEach(function(key, index) {
var k = key;
$("#adminsrvislem").find("#"+k).val(P[key]);
});
$("#adminsrvislem").find("#gvnkrktrrnkx").css("background","#"+P.gvnkrktrrnk);
return;
}
if(akmt=="ODABILGILERINIAL")
{
var P = bilgi[0];
Object.keys(P).forEach(function(key, index) {
var k = key;
$("#odaayar").find("#ayar"+k).val(P[key]);
});
return;
}
if(akmt=="CARKBILGILERINIAL")
{

var P = bilgi[0];
$("#admincarkislem").find("#carksysa0").val(P.durum);
$("#admincarkislem").find("#carksysp0").val(P.d1);
$("#admincarkislem").find("#carksysp1").val(P.d2);
$("#admincarkislem").find("#carksysp2").val(P.d3);
$("#admincarkislem").find("#carksysp3").val(P.d4);
$("#admincarkislem").find("#carksysp4").val(P.d5);
$("#admincarkislem").find("#carksysp5").val(P.d6);
return;
}

if(akmt=="MAILYSKLISTESI")
{
var bop = $("#AdminAltKisim").find("#mailyskislem");
bop.find("#maillistesix").empty();
adminx = bilgi;
blist=null;
$("#AdminAltKisim").find("#formmailekle").hide();
bop.find("#sayinesne b").html(adminx.length);
for(i=0;i<adminx.length;i++)
{
bop.find("#maillistesix").append('<option value="'+i+'" style="text-align: left;">'+adminx[i].maske+' ('+adminx[i].sebep+')</option>');
}	
return;
}
if(akmt=="MAILYSKDUZENLENDI")
{
dialoguyari(bilgi[0].maske+" Mailyasa�� ba�ar�l� �ekilde d�zenllendi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null != sonkomut)
{
$("#AdminAltKisim").find("#mailyskislem").find("fieldset").hide();
$("#AdminAltKisim").find("#mailyskislem").find("fieldset").first().show();
ws.send(jsy(sonkomut));	
}
return;
}
if(akmt=="MAILYSKEKLENDI")
{
dialoguyari(bilgi[0].maske+" Mailyasa�� ba�ar�l� �ekilde eklendi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null != sonkomut)
{
$("#AdminAltKisim").find("#mailyskislem").find("fieldset").hide();
$("#AdminAltKisim").find("#mailyskislem").find("fieldset").first().show();
ws.send(jsy(sonkomut));	
}
return;
}
if(akmt=="MAILYSKSILINDI")
{
dialoguyari(bilgi[0].maske+" Mailyasa�� ba�ar�l� �ekilde silindi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null != sonkomut)
{
$("#AdminAltKisim").find("#mailyskislem").find("fieldset").hide();
$("#AdminAltKisim").find("#mailyskislem").find("fieldset").first().show();
ws.send(jsy(sonkomut));	
}
return;
}
if(akmt=="KULLSUSTURSILINDI")
{
dialoguyari(bilgi[0].kull+" kullan�c�s�n�n, susturmas� silindi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null != sonkomut)
{
$("#AdminAltKisim").find("#adminsusturislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminsusturislem").find("fieldset").first().show();
ws.send(jsy(sonkomut));	
}
return;
}
if(akmt=="NICKXONAYLANDI")
{
$("#AdminAltKisim").find("#adminnickonayislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminnickonayislem").find("fieldset").first().show();
dialoguyari(bilgi[0].hedef+" Nick Onayland�.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="NICKONAYLISTESI")
{
var bop = $("#AdminAltKisim").find("#adminnickonayislem");
bop.find("#nickonaylistesix").empty();
adminx = bilgi;
blist=null;
$("#AdminAltKisim").find("#formnickbilgigor").hide();
bop.find("#sayinesne b").html(adminx.length);
for(i=0;i<adminx.length;i++)
{
bop.find("#nickonaylistesix").append('<option value="'+i+'" style="text-align: left;">'+adminx[i].kull+' ('+adminx[i].mail+')'+' ('+adminx[i].sonip+')</option>');
}	
return;
}
if(akmt=="BANLISTESI")
{
var bop = $("#AdminAltKisim").find("#adminbanislem");
bop.find("#banlistesix").empty();
adminx = bilgi;
blist=null;
$("#AdminAltKisim").find("#formbanekle").hide();
bop.find("#sayinesne b").html(adminx.length);
for(i=0;i<adminx.length;i++)
{
var bts = "";
var tsc ="";
if("undefined" !== typeof adminx[i].kull && null!= adminx[i].kull && "" != adminx[i].kull)
{
bts+=" "+adminx[i].kull+"";	
tsc+= "N";
}
if("undefined" !== typeof adminx[i].ip && null!= adminx[i].ip && "" != adminx[i].ip)
{
if(bts!="")bts+=",";
if(tsc!="")tsc+=",";
bts+=" "+adminx[i].ip+"";	
tsc+= "I";
}
if("undefined" !== typeof adminx[i].cihaz && null!= adminx[i].cihaz && "" != adminx[i].cihaz)
{
if(bts!="")bts+=",";
if(tsc!="")tsc+=",";
bts+=" "+adminx[i].cihaz+"";	
tsc+= "C";
}
if(bts!="")
{
if(tsc!="")tsc="("+tsc+") ";	
bop.find("#banlistesix").append('<option value="'+i+'" style="text-align: left;">('+adminx[i].id+")"+tsc+bts+'</option>');
}
}	
return;
}
if(akmt=="BANDUZENLENDI")
{
$("#AdminAltKisim").find("#adminbanislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminbanislem").find("fieldset").first().show();
dialoguyari(bilgi[0].kull+" nolu ban d�zenlendi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="BANEKLENDI")
{
$("#AdminAltKisim").find("#adminbanislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminbanislem").find("fieldset").first().show();
dialoguyari("Ban eklendi.","Tamam",null);	
ws.send(jsy(sonkomut));
if("undefined" !== typeof sonkomut && null !== sonkomut && "" != sonkomut)ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="BANSILINDI")
{
$("#AdminAltKisim").find("#adminbanislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminbanislem").find("fieldset").first().show();
dialoguyari(bilgi[0].kull+" nolu ban silindi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="OTOGLOBALLISTESI")
{
var bop = $("#AdminAltKisim").find("#otoglobalislem");
bop.find("#otogloballistesix").empty();
adminx = bilgi;
blist=null;
$("#AdminAltKisim").find("#formotoglobalekle").hide();
bop.find("#sayinesne b").html(adminx.length);
for(i=0;i<adminx.length;i++)
{
var Bs = "Oto Global ";
var Tm = adminx[i].saatbs;
if(Tm<10)Tm = "0"+Tm;
var St = adminx[i].dakikabs;
if(St<10)St = "0"+St;
var Tm = Tm+":"+St;
Bs+= "("+Tm+") ";
Bs+= "("+adminx[i].g0+""+adminx[i].g1+""+adminx[i].g2+""+adminx[i].g3+""+adminx[i].g4+""+adminx[i].g5+""+adminx[i].g6+")";
bop.find("#otogloballistesix").append('<option value="'+i+'" style="text-align: left;">'+Bs+'</option>');
}	
return;
}
if(akmt=="ETKINLIKLISTESI")
{
	var bop = $("#AdminAltKisim").find("#etkinlikayar");
	bop.find("#etkinliklistesix").empty();

	adminx = bilgi;
	blist = null;

	$("#AdminAltKisim").find("#formetkinlikekle").hide();
	bop.find("#sayinesne b").html(adminx.length);

	for(i=0;i<adminx.length;i++)
	{
		var Bs = "Etkinlik " + (["T\u00fcm\u00fc","Okey","Batak","101 Okey","Pi\u015fti","Tavla"][Number(adminx[i].oyuntipi)]||"?")+" ";
		Bs += "(" + adminx[i].ezaman + ") ";

		if(adminx[i].puanturu == "arti")
		{
			Bs += "(+" + adminx[i].puandegeri + " Puan) ";
		}
		else
		{
			Bs += "(" + adminx[i].puandegeri + " Kat) ";
		}

		Bs += "(E�li:" + adminx[i].masaesli + ") ";
		Bs += "(Renkli:" + adminx[i].masarenkli + ") ";
		Bs += "(G�sterge:" + adminx[i].masagosterge + ") ";
		Bs += "(El:" + adminx[i].masael + ") ";

		bop.find("#etkinliklistesix").append(
			'<option value="'+i+'" style="text-align: left;">'+Bs+'</option>'
		);
	}

	return;
}
if(akmt=="ETKINLIKDUZENLENDI")
{
dialoguyari("Etkinlik D�zenlendi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null !== sonkomut && "" != sonkomut)ws.send(jsy(sonkomut));
return;
}
if(akmt=="ETKINLIKEKLENDI")
{
dialoguyari("Etkinlik Eklendi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null !== sonkomut && "" != sonkomut)ws.send(jsy(sonkomut));
return;
}
if(akmt=="ETKINLIKSILINDI")
{
dialoguyari("Etkinlik Silindi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null !== sonkomut && "" != sonkomut)ws.send(jsy(sonkomut));
return;
}
if(akmt=="OTOGLOBALDUZENLENDI")
{
dialoguyari("Global D�zenlendi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null !== sonkomut && "" != sonkomut)ws.send(jsy(sonkomut));
return;
}
if(akmt=="OTOGLOBALEKLENDI")
{
dialoguyari("Global Eklendi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null !== sonkomut && "" != sonkomut)ws.send(jsy(sonkomut));
return;
}
if(akmt=="OTOGLOBALSILINDI")
{
dialoguyari("Global Silindi.","Uyari",null);	
if("undefined" !== typeof sonkomut && null !== sonkomut && "" != sonkomut)ws.send(jsy(sonkomut));
return;
}
if(akmt=="SUSTURXLISTESI")
{
var bop = $("#AdminAltKisim").find("#adminsusturislem");
bop.find("#susturlistesix").empty();
adminx = bilgi;
blist=null;
$("#AdminAltKisim").find("#formsusturekle").hide();
bop.find("#sayinesne b").html(adminx.length);
for(i=0;i<adminx.length;i++)
{
bop.find("#susturlistesix").append('<option value="'+i+'" style="text-align: left;">'+adminx[i].kull+'</option>');
}	
return;
}
if(akmt=="SPAMLISTESI")
{
var bop = $("#AdminAltKisim").find("#adminspamislem");
bop.find("#spamlistesix").empty();
adminx = bilgi;
blist=null;
$("#AdminAltKisim").find("#formspamekle").hide();
bop.find("#sayinesne b").html(adminx.length);
for(i=0;i<adminx.length;i++)
{
bop.find("#spamlistesix").append('<option value="'+i+'" style="text-align: left;">'+adminx[i].maske+' ('+adminx[i].sebep+')</option>');
}	
return;
}
if(akmt=="MASARENKLERIXISLEMXLISTESI")
{
var bop = $("#AdminAltKisim").find("#adminmasanoyonetimi");
bop.find("#ozelmasalerilistesix").empty();
adminx = bilgi;
blist=null;
$("#AdminAltKisim").find("#formnickbilgigor").hide();
bop.find("#sayinesne b").html(adminx.length);
for(i=0;i<adminx.length;i++)
{
bop.find("#ozelmasalerilistesix").append('<option value="'+i+'" style="text-align: left;">'+adminx[i].kull+'</option>');
}	
return;
}
if(akmt=="MASARENKLERIDUZENLENDI")
{
$("#AdminAltKisim").find("#adminmasanoyonetimi").find("fieldset").hide();
$("#AdminAltKisim").find("#adminmasanoyonetimi").find("fieldset").first().show();
dialoguyari(bilgi[0].kull+" Masa No D�zenlendi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="MASARENKLERIEKLENDI")
{
$("#AdminAltKisim").find("#adminmasanoyonetimi").find("fieldset").hide();
$("#AdminAltKisim").find("#adminmasanoyonetimi").find("fieldset").first().show();
dialoguyari(bilgi[0].kull+" Masa No Eklendi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="KULLSUSTURDUZENLENDI")
{
$("#AdminAltKisim").find("#adminsusturislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminsusturislem").find("fieldset").first().show();
dialoguyari(bilgi[0].kull+" Sustur D�zenlendi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="MASARENKLERISILINDI")
{
$("#AdminAltKisim").find("#adminmasanoyonetimi").find("fieldset").hide();
$("#AdminAltKisim").find("#adminmasanoyonetimi").find("fieldset").first().show();
dialoguyari(bilgi[0].kull+" Masa No Silindi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="PREMXLISTESI")
{
var bop = $("#AdminAltKisim").find("#premiumislem");
bop.find("#premlistesix").empty();
adminx = bilgi;
blist=null;
$("#AdminAltKisim").find("#formpremekle").hide();
bop.find("#sayinesne b").html(adminx.length);
for(i=0;i<adminx.length;i++)
{
bop.find("#premlistesix").append('<option value="'+i+'" style="text-align: left;">'+adminx[i].kull+'</option>');
}	
return;
}
if(akmt=="NICKXLISTESI")
{
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").first().show();	
var bop = $("#AdminAltKisim").find("#adminnickislem");
bop.find("#nicklistesix").empty();
adminx = bilgi;
blist=null;
bop.find("#sayinesne b").html(adminx.length);
for(i=0;i<adminx.length;i++)
{
bop.find("#nicklistesix").append('<option value="'+i+'" style="text-align: left;">'+adminx[i].kull+'</option>');
}	
return;
}
if(akmt=="NICKRENKLERIXLISTESI")
{
$("#AdminAltKisim").find("#adminnickrenkyonetimi").find("fieldset").hide();
$("#AdminAltKisim").find("#adminnickrenkyonetimi").find("fieldset").first().show();	
var bop = $("#AdminAltKisim").find("#adminnickrenkyonetimi");
bop.find("#nickrenklerilistesix").empty();
adminx = bilgi;
blist=null;
bop.find("#sayinesne b").html(adminx.length);
for(i=0;i<adminx.length;i++)
{
bop.find("#nickrenklerilistesix").append('<option value="'+i+'" style="text-align: left;">'+adminx[i].kull+'</option>');
}	
return;
}
if(akmt=="NICKRENKLERIDUZENLENDI")
{
$("#AdminAltKisim").find("#adminnickrenkyonetimi").find("fieldset").hide();
$("#AdminAltKisim").find("#adminnickrenkyonetimi").find("fieldset").first().show();
dialoguyari(bilgi[0].kull+" Renk g�ncellendi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="NICKRENKLERIEKLENDI")
{
$("#AdminAltKisim").find("#adminnickrenkyonetimi").find("fieldset").hide();
$("#AdminAltKisim").find("#adminnickrenkyonetimi").find("fieldset").first().show();
dialoguyari(bilgi[0].kull+" Renk eklendi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="NICKRENKLERISILINDI")
{
$("#AdminAltKisim").find("#adminnickrenkyonetimi").find("fieldset").hide();
$("#AdminAltKisim").find("#adminnickrenkyonetimi").find("fieldset").first().show();
dialoguyari(bilgi[0].kull+" Renk silindi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="NICKXPUANDUZENLENDI")
{
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").first().show();
dialoguyari(bilgi[0].hedef+" Puan g�ncellendi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="NICKXDUZENLENDI")
{
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").first().show();
dialoguyari(bilgi[0].hedef+" nick de�i�tirildi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="NICKXSIFREDUZENLENDI")
{
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").first().show();
dialoguyari(bilgi[0].hedef+" nick �ifresi de�i�tirildi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="NICKXSILINDI")
{
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").first().show();
dialoguyari(bilgi[0].hedef+" nicki silindi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="NICKXDUZENLENDI")
{
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").first().show();
dialoguyari(bilgi[0].hedef+" nickinin bilgileri g�ncellendi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="NICKXAVATARDUZENLENDI")
{
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").first().show();
dialoguyari(bilgi[0].hedef+" nickinin avatar bilgileri g�ncellendi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="NICKXAVATARSILINDI")
{
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").hide();
$("#AdminAltKisim").find("#adminnickislem").find("fieldset").first().show();
dialoguyari(bilgi[0].hedef+" nickinin avatar bilgileri silndi.","Tamam",null);	
ws.send(jsy(sonkomut));	
return;	
}
if(akmt=="ADMINLISTESI")
{
var bop = $("#AdminAltKisim").find("#adminislem");
bop.find("#adminlistesix").empty();
if(mydata.lobidata.uid!=1)bilgi = bilgi.filter(s => s.nick != "Metaren");
adminx = bilgi;
blist=null;
$("#AdminAltKisim").find("#formadminekle").hide();
bop.find("#sayinesne b").html(adminx.length);
for(i=0;i<adminx.length;i++)
{
bop.find("#adminlistesix").append('<option value="'+i+'" style="text-align: left;">'+adminx[i].nick+'</option>');
}	
return;
}	
if(akmt=="MESAJ")
{
dialoguyari(bilgi[0].msj,"Uyari",null);	
return;
}
if(akmt=="ADMINGUNCELLENDI")
{
dialoguyari(bilgi[0].kull+" admini, se�ti�iniz yeni ayarlar ile g�ncellendi.","Uyari",null);	
ws.send(jsy(sonkomut));	
return;
}
if(akmt=="ADMINEKLENDI")
{
dialoguyari(bilgi[0].kull+" admini, ba�ar�l� �ekilde eklendi.","Uyari",null);	
ws.send(jsy(sonkomut));	
return;
}
if(akmt=="ADMINSILINDI")
{
dialoguyari(bilgi[0].kull+" admini, ba�ar�l� �ekilde silindi.","Uyari",null);	
ws.send(jsy(sonkomut));
blist=null;	
return;
}
if(akmt=="DJLISTESI")
{
var bop = $("#AdminAltKisim").find("#djislem");
bop.find("#adminlistesix").empty();
adminx = bilgi;
blist=null;
$("#AdminAltKisim").find("#formdjekle").hide();
bop.find("#sayinesne b").html(adminx.length);
for(i=0;i<adminx.length;i++)
{
bop.find("#adminlistesix").append('<option value="'+i+'" style="text-align: left;">'+adminx[i].nick+'</option>');
}	
return;
}	
if(akmt=="DJGUNCELLENDI")
{
dialoguyari(bilgi[0].kull+" DJ, se�ti�iniz yeni ayarlar ile g�ncellendi.","Uyari",null);	
ws.send(jsy(sonkomut));	
return;
}
if(akmt=="DJEKLENDI")
{
dialoguyari(bilgi[0].kull+" DJ, ba�ar�l� �ekilde eklendi.","Uyari",null);	
ws.send(jsy(sonkomut));	
return;
}
if(akmt=="DJSILINDI")
{
dialoguyari(bilgi[0].kull+" Dj, ba�ar�l� �ekilde silindi.","Uyari",null);	
ws.send(jsy(sonkomut));
blist=null;	
return;
}
if(akmt=="ODALOGODEGIS")
{
mydata.lobidata.odalogo = bilgi[0].odalogo;	
if(mydata.lobidata.odalogo !="0")
{
$(mydata.pencere["lobi0"]).find("#SalonOdaLogosu").removeClass("Gizli");
$(mydata.pencere["lobi0"]).find("#SalonOdaLogosu").attr("src",window.AyarOdaLogoListe[strInt(mydata.lobidata.odalogo)-1][1]);
}
else
{
$(mydata.pencere["lobi0"]).find("#SalonOdaLogosu").addClass("Gizli");	
}
return;
}
if(akmt=="TOPICGUNCELLENDI")
{
mydata.lobidata.tpc = bilgi[0].	tpc;
var topc = smilekont(mydata.lobidata.tpc);
$(mydata.pencere["lobi0"]).find("#SalonOdaTopic").html(topc);
return;
}
if(akmt=="RADYOGUNCELLENDI")
{
mydata.lobidata.rdyurl = bilgi[0].url;	
Radyo_SonURL = mydata.lobidata.rdyurl;
window.radyo.src=Radyo_SonURL;
window.radyo.load();
$(document).trigger("EvtRadyoGuncelle", [Radyo_SonURL,100,8]);
return;
}
if(akmt=="KAYITAVATARLOG")
{
P = bilgi[0];	
var htm = "*** "; 
if(P.msg == "Avatar")
{
htm+= "<button class='avataronay btn btn-danger'>[Resim Onay�]</button> : ";
htm+= P.gnick+" kullan�c�s� "+P.kmt;
}
else
{
htm+= "<button class='btn btn-danger'>Kay�t Onay�</button> : ";
htm+= P.gnick+" kullan�c�s� Kay�t onay� bekliyor.";
}	
var html = '<div class="RenkAdminAvatarAktifLog Yazilar OrtaFont">'+htm+'</div>';	
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();
for (di in mydata.pencere) {
if(di.indexOf("private")>-1)
{
$(mydata.pencere[di]).find("#OzelYaziTahtasi").append(html);
ozelscrl(di);	
}
if(di.indexOf("masa")>-1)
{
$(mydata.pencere[di]).find("#MasaYaziTahtasi").append(html);
masascrl(di); 	
}
}
return;
}
if(akmt=="GENELODAMSG" || akmt=="GENELMSG")
{
P = bilgi[0];
P.mesaj = smilekont(P.mesaj);	
var htm = "*** [Genel Mesaj] : "; 
if("undefined" !== typeof P.kim && null != P.kim) htm+= "("+P.kim+") ";
htm+= P.mesaj;
var html = '<div class="RenkGenelMesaj Yazilar OrtaFont">'+htm+'</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();
for (di in mydata.pencere) {
if(di.indexOf("private")>-1)
{
$(mydata.pencere[di]).find("#OzelYaziTahtasi").append(html);
ozelscrl(di);	
}
if(di.indexOf("masa")>-1)
{
$(mydata.pencere[di]).find("#MasaYaziTahtasi").append(html);
masascrl(di); 	
}
}
}
if(akmt=="ETKINLIKMSG")
{
P = bilgi[0];
P.mesaj = smilekont(P.mesaj);	
var htm = "*** [Puan Etkinli�i] : "; 
if("undefined" !== typeof P.kim && null != P.kim) htm+= "("+P.kim+") ";
htm+= P.mesaj;
var html = '<div class="RenkEtkinlikMesaj Yazilar OrtaFont">'+htm+'</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();
for (di in mydata.pencere) {
if(di.indexOf("private")>-1)
{
$(mydata.pencere[di]).find("#OzelYaziTahtasi").append(html);
ozelscrl(di);	
}
if(di.indexOf("masa")>-1)
{
$(mydata.pencere[di]).find("#MasaYaziTahtasi").append(html);
masascrl(di); 	
}
}
}




	
}
function klog(gelen)
{

var akmt = gelen.akmt;
var bilgi = gelen.param;
if(akmt=="avlog")
{

window.DialogGoster({
baslik: "Resim Onay Ekran�",
icerik: "<div id='avlog' style='overflow:auto;height: 50vh;max-height: 410px;min-height: 240px;border: none !important;width: 100%;'></div>"
});

var logs = `<center><h6>Avatarlar ��lemleri</h6></center>`;
logs += `<center><button class="btn btn-success btn-block"  id='reload'>Yenile</button></center><hr>`;
logs += `<table style="width:100%;border: 1px solid black; border-collapse: collapse;font-size:14px;" border="1">
           <tbody>`;
var onaysiz = bilgi.filter(s => s.durum==0);
if(onaysiz.length<1){
logs += `<tr><td colspan="4" height="60px" style="text-align:center;color:green;vertical-align: middle;"><b>Onaylanmam�� Avatar Yok</b></td></tr>`;
}
var drm=0;
bilgi.forEach(function(item) {
var aurl = item.avatar;
var zaman = new Date(item.zaman).toLocaleString('tr-TR', { hour12: false });
var zayr = zaman.split(" ");
var tarih = zayr[0];
var saat = zayr[1];
var kull = item.user_name;
var durum = item.durum;
var dtext = "";
var id = item.id;
if(durum == 0)dtext = "Onay Bekliyor";
if(durum == 1)dtext = "Onayland� ("+item.onaylayan+")";
if(durum == 2)dtext = "Red Edildi ("+item.onaylayan+")";
if(drm != durum)
{
var ttext = "";	
if(durum == 1)ttext = "Onaylanan Avatarlar";
if(durum == 2)ttext = "<span style='color:red;'>Red Edilen Avatarlar</span>";
logs += `<tr><td colspan="4" height="60px" style="text-align:center;color:green;vertical-align: middle;"><hr>${ttext}</td></tr>`;
}

logs += `<tr style="border:2px solid;"><td style="border:1px solid;width:25%;"><img src="${aurl}" alt="Avatar" style="cursor:pointer;!important;pointer-events:unset !important" id="avatar" data-user="${kull}"></td><td>&nbsp;`;

logs += `<b>Nick:</b> ${kull}<br>&nbsp;<b>Tarih:</b> ${tarih}<br>&nbsp;<b>Saat: </b>${saat}<br>`;
drm = durum;	

logs += `&nbsp;<b>${dtext}</b>`;
logs += `</td>`;
if(item.durum==0){

logs += `<td style="vertical-align: middle;width:25%;"><button class="btn btn-primary btn-block" style="cursor:pointer;width:90%;" id='onay' data-id="${id}">Onayla</button><br><br>`;
logs += `<button class="btn btn-danger btn-block" style="cursor:pointer;width:90%;" id='red' data-id="${id}">Red Et</button>`;
}
else
{
if((mydata.lobidata.yetkib2 & 8192) !=0){
logs += `<td style="vertical-align: middle;width:25%;"><button class="btn btn-danger btn-block" style="cursor:pointer;width:90%;" id='sil' data-id="${id}">Sil</button>`;	
}
else
{
logs += `<td style="vertical-align: middle;width:10px;">`;	
}
}


logs += `</td><td></td></tr>`;
	
});	

$("#avlog").off("click", "#sil").on("click", "#sil", function() {
$(this).attr("disabled","disabled");
let secilenID = $(this).data("id"); 	
	ws.send(jsy({"proto": skomuter, "veri": [{"prm":"AVATLOG"},{"prm":5},{"prm":secilenID}]}));
});
$("#avlog").off("click", "#reload").on("click", "#reload", function() {
$(this).attr("disabled","disabled");	
	ws.send(jsy({"proto": skomuter, "veri": [{"prm":"AVATLOG"},{"prm":0}]}));
});
$("#avlog").off("click", "#onay").on("click", "#onay", function() {
$(this).attr("disabled","disabled");
let secilenID = $(this).data("id"); 	
	ws.send(jsy({"proto": skomuter, "veri": [{"prm":"AVATLOG"},{"prm":1},{"prm":secilenID}]}));
});
$("#avlog").off("click", "#red").on("click", "#red", function() {
$(this).attr("disabled","disabled");
let secilenID = $(this).data("id"); 	
	ws.send(jsy({"proto": skomuter, "veri": [{"prm":"AVATLOG"},{"prm":2},{"prm":secilenID}]}));
});

$("#avlog").off("click", "#avatar").on("click", "#avatar", function() {
try{	
avlodscrl = $("#avlog")[0].scrollTop;	
}catch(e){}
var icerik = $(this).clone();	
    let user = $(this).data("user"); 
    var d = {"baslik":user + " - Avatar Resmi","icerik":icerik};
window.DialogGoster(d,{"yazi":"Tamam","islev":function(){
$("#extramodal").find("#DlgButonKapat").click();
}});
$("#extramodal").find("#DlgButonKapat").off("click");
$("#extramodal").find("#DlgButonKapat").on("click",function()
{
$("#extramodal").removeClass("show");
$("#extramodal .SDlgOrtakIc").removeAttr("style");	
$("#extramodal").find(".SDlgOrtakIc").attr("class","SDlgOrtakIc SDlgBeyaz");
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"AVATLOG"},{"prm":0},]}));
});
});
$("#avlog").html(logs);
try{
if( "undefined" != typeof avlodscrl && avlodscrl > 0){
$("#avlog")[0].scrollTop  = avlodscrl; 
 avlodscrl =0; 
 }
}catch(e){} 	
return
}

if(akmt=="avinit")
{
var P = bilgi[0];
var J = '';	
var adiv = $('#modalavatarsetting');
adiv.addClass("show");	
adiv.find("#DlgButonKapat,#DlgButonIptal").off("click");
adiv.find("#DlgButonKapat,#DlgButonIptal").on("click",function(){adiv.removeClass("show");});
adiv.find("#DlgButonTamam").removeAttr("disabled");
if (P.d == 1) {
    adiv.find("#DlgButonTamam").attr("disabled","disabled");    
    J = 'Hen�z onay bekleyen bir resminiz bulunmaktad�r.<br>L�tfen y�neticilerimizin incelemesini bekleyin.';
	
}
else if (P.d == 2) {
    adiv.find("#DlgButonTamam").attr("disabled","disabled");    
    J = 'Profil resminiz yak�n zamanda g�ncellendi.<br>Yeni bir resim y�kleyebilmek i�in ' + (P.t + 1) + ' dakika beklemeniz gerekmektedir.';
	
}

else {
J =`
<style>#resim-isleri .fileinput-button {margin-top:5px</style>
<div style="border: 1px solid #62d900;padding:5px 0px;width: 100%;height: 255px;">
    <div style="float:left;width:35%" id="resim-isleri">
        <span id="ResimSec" class="FontK fileinput-button ui-button ui-widget ui-state-default ui-corner-all ui-button-text-icon-primary" role="button"><span class="ui-button-icon-primary ui-icon ui-icon-plusthick"></span>
            <span class="ui-button-text">
                <span>Resim Se�</span>
            </span>
            <input type="file" id="upload" name="img[]" accept="image/*" style="width: 105px; height: 26px;">
        </span>
        <span class="FontK saga-cevir res-goster fileinput-button ui-button ui-widget ui-state-default ui-corner-all ui-button-text-icon-primary" role="button"><span class="ui-button-icon-primary ui-icon ui-icon-arrowreturnthick-1-w"></span>
            <span id="sol" class="ui-button-text">
                <span>Sola �evir</span>
            </span>
        </span>
        <span class="FontK sola-cevir res-goster fileinput-button ui-button ui-widget ui-state-default ui-corner-all ui-button-text-icon-primary" role="button"><span class="ui-button-icon-primary ui-icon ui-icon-arrowreturnthick-1-e"></span>
            <span id="sag" class="ui-button-text">
                <span>Sa�a �evir</span>
            </span>
        </span>
        <span class="FontK resim-yukle res-goster fileinput-button ui-button ui-widget ui-state-default ui-corner-all ui-button-text-icon-primary" role="button"><span class="ui-button-icon-primary ui-icon ui-icon-check"></span>
            <span id="tamamla" class="ui-button-text">
                <span style>Y�kle</span>
            </span>
        </span>
    </div>
    <div id="upload-avatar" style="width:130px;float: right;position: relative;top: 0;"></div>
    <div id="upload-avatar-i" style="width: 130px;float: right;position: relative;top: 5px;display: block;left: 1px;">
        <form id='Mtravtr' method='POST' name='Mtravtr' enctype='multipart/form-data' action='dummy.php'>
            <label class='Hand' id="gizli" style="display:none;">
                <input type='hidden' name='avtrSecim' id='uploadreko' value=''> <img border='0' id='rsonuc'  src='' />
            </label>
        </form>
    </div>
</div>
<script type="text/javascript">
var $uploadCrop;
var wingenis =En();
var winyuksek =Boy();
var J = (((wingenis * 0.2) + (winyuksek * 0.2))/2); 
if(J < 100) J = 100;
if(J > 200) J = 200;
J = Math.ceil(J);
$("#upload-avatar").width(J + 10);
$("#upload-avatar-i").width(J);
$("#rsonuc").width(J-10);
function readFile(input) {
	if(input.files && input.files[0]) {
		var reader = new FileReader();
			reader.onload = function (e) {
				var image = new Image;
				image.src = e.target.result;
				image.onerror = function(){
					$('#DlgButonKapat.butonMavi.butonText.FontK').click();
					reader.abort();
				}
				image.onload = function() {
					$uploadCrop.croppie('bind', {
						url: image.src
					});
					$('.saga-cevir,.sola-cevir,.resim-yukle').removeClass('res-goster');
				}
        }
       reader.readAsDataURL(input.files[0]);
    }
}
$uploadCrop = $('#upload-avatar').croppie({
    enableExif: true,
	viewport: {
		width: J,
		height: J,
		type: 'circle'
	},
	boundary: {
		width: J + 5,
		height: J + 5
	},
	enableOrientation: true
});
$("#sol").on("click", function () {
	$uploadCrop.croppie('rotate', -90);
});
$("#sag").on("click", function () {
	$uploadCrop.croppie('rotate', +90);
});
function bindButton() {
	$('.resim-yukle').one('click', function (ev) {
		$uploadCrop.croppie('result', {
			type: 'base64',
			size: { width: 500, height: 500 }
					}).then(function (resp) {
			html = resp;
			$("#rsonuc").attr("src", html);
			$("#uploadreko").attr("value", html);
			$("#upload-avatar-i").show();
			$("#upload-avatar").hide();
			$("#gizli").show();
		});
	});
}
$('#upload').on('change', function () {
	readFile(this);
	bindButton();
});
$('#ResimSec').on('click', function (ev) {
	$("#upload-avatar-i").hide();
	$("#upload-avatar").show();
	$('.saga-cevir,.sola-cevir,.resim-yukle').addClass('res-goster');
});
$('.resim-yukle').on('click', function (ev) {
	$('.saga-cevir,.sola-cevir,.resim-yukle').addClass('res-goster');
});
</script>`;
}
adiv.find("#DlgSayfaAvatarIslem").html(J);
if(P.d == 1 || P.d == 2)return;
adiv.find("#DlgButonTamam").removeAttr("disabled");
adiv.find("#DlgButonTamam").html("G�ncelle");	
adiv.find("#DlgButonTamam").off("click");
adiv.find("#DlgButonTamam").on("click",function(){
$(this).attr("disabled","disabled");
$(this).html("Y�kleniyor...");	
$.ajax({
				url:engineURL+"?Komut=AvatarYukle",
				type : "post",
				cache: false,
				traditional: true,
				data : {"avtrSecim" : $("#uploadreko").val(),"uid":mydata.lobidata.uid,"kull":mydata.kull,"hash":mydata.hash},
				dataType: 'json',
				success: function(J)
				{	
adiv.find("#DlgButonTamam").removeAttr("disabled");
adiv.find("#DlgButonTamam").html("G�ncelle");					
if(J.x[0].k == "HATA")
{
dialoguyari(J.x[0].s,"Hata",null);	
return;	
}
if(J.x[0].k == "TAMAM" || J.x[0].k == "TAMAM2")
{
dialoguyari(J.x[0].s,"Uyari",null);	
adiv.removeClass("show");
//ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"AVATAR"},{"prm":J.x[0].m}]}));
return;	
}
}
});
});
return;
}	
if(akmt=="log")
{
var altkmt = gelen.altkmt; 
var baslik = gelen.baslik;
var port = gelen.port;
var kmt1=gelen.kmt1;
var kull = gelen.kull;
var target = gelen.target;
var hedef = gelen.hedef;
var tw = gelen.tw;
var sayfa = gelen.sayfa;
var total_pages = gelen.tsayfa;
var page = sayfa;
if(page == 0)page = total_pages;
var logs = `<h3 class="text-center mt-3">Port: ${port} - Son 48 Saat ${baslik}</h3>`;
logs += ` <table class="table table-bordered table-striped" style="width:100%;">
            <thead>
                <tr >
                    <th style="width:15%">Zaman</th>
                    <th style="width:10%">${kull}</th>`;
if(tw>0)logs += `<th style="width:10%">${target}</th>`;
logs += ` <th>${kmt1}</th>
                </tr>
            </thead>
            <tbody>`;
if(bilgi.length<1){
logs += `<tr><td colspan="4" class="text-center">Kay�t Yok</td></tr>`;	
}	
bilgi.forEach(function(item) {
let mesaj = item.string;
if (hedef == "log_ozel" || hedef == "log_masa") {
if (/\.(gif|jpg|png|jpeg|webp|avif|bmp|ico)$/i.test(mesaj)) {
        const resupload = mesaj
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
        mesaj = `<img src="${baseUrlA}resupload/${resupload}" class="upload" data-user="${item.kull}">`;
    }
}

	
logs += `<tr>
                        <td>${new Date(item.zaman).toLocaleString('tr-TR', { hour12: false })}</td>
                        <td>${item.kull}</td>`;
if(tw>0)logs += `<td>${item.target}</td>`;
 logs += `<td ${item.s}> ${mesaj}</td>
                    </tr>`;	
	
});
logs += `</table>`;
logs += `<div class="pagination d-flex justify-content-center"><ul>`;
if (page > 1) {
    logs += `<li class="sayfa-link" data-sayfa="1">&lt;&lt;</li>`;
	logs += `<li class="sayfa-link" data-sayfa="${page - 1}">&lt;</li>`;
}
let basla = Math.max(1, page - 5);
let son = Math.min(total_pages, page + 5);
for (let i = basla; i <= son; i++) {
    if (i == page) {
        logs += `<li class="active"><span>${i}</span></li>`;
    } else {
        logs += `<li class="sayfa-link" data-sayfa="${i}">${i}</li>`;
    }
}
if (page < total_pages) {
    logs += `<li class="sayfa-link" data-sayfa="${page + 1}">&gt;</li>`;
	logs += `<li class="sayfa-link" data-sayfa="${total_pages}">&gt;&gt;</li>`;
}
logs +=  `</ul></div>`;

logs += `<div class="text-center my-4">
            <button id="reload" class="btn btn-primary" disabled>Sayfay� Yenile</button>
            </div>`;
if((mydata.lobidata.yetkib2 & 8192) !=0){ logs += `<div class="text-center my-4">
            <button class="btn btn-danger logcls"  >Loglar� Temizle</button>
            </div>`;
}
$("#lpenceresi").off("click", "#reload").on("click", "#reload", function() {
	$(this).attr("disabled","disabled");
    ws.send(jsy({
        "proto": skomuter, 
        "veri": [{"prm":"LOG"}, {"prm":hedef}, {"prm":sayfa}]
    }));	
});
if(btac)clearTimeout(btac);
var btac =setTimeout(function(){$("#lpenceresi").find("#reload").removeAttr("disabled")},250);
$("#lpenceresi").off("click", ".sayfa-link").on("click", ".sayfa-link", function(e) {
    let secilenSayfa = $(this).data("sayfa"); 
    ws.send(jsy({
        "proto": skomuter, 
        "veri": [{"prm":"LOG"}, {"prm":hedef}, {"prm":secilenSayfa}]
    }));
});
$("#lpenceresi").off("click", ".ban-kaldir").on("click", ".ban-kaldir", function(e) {
    let secilenSayfa = $(this).data("id"); 
    dialogonay(secilenSayfa+" Nolu ban silinecek Emin misiniz?","Onay",function(){
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"BANISLEM"},{"prm":"SIL"}]};
ghm.veri.push({"prm":secilenSayfa});
ws.send(jsy(ghm));		
});	
});
$("#lpenceresi").off("click", ".upload").on("click", ".upload", function(e) {
var icerik = $(this).clone();	
    let user = $(this).data("user"); 
    var d = {"baslik":user + " - Log Mesaj Resmi","icerik":icerik};
window.DialogGoster(d,{"yazi":"Tamam","islev":function(){$("#extramodal").find("#DlgButonKapat").click();}})		
});	
$("#lpenceresi").off("click", ".logcls").on("click", ".logcls", function(e) {
dialogonay(baslik + " tamamen silinecek Emin misiniz?","Onay",function(){
ws.send(jsy({
        "proto": skomuter, 
        "veri": [{"prm":"LOG"}, {"prm":hedef}, {"prm":sayfa},{"prm":1}]
    }));		
});		
});	
$("#lpenceresi").html(logs);

$("#lpenceresi").off("contextmenu");
$("#lpenceresi").on("contextmenu", function(e) {
        e.stopPropagation(); 
    });

var tahta = $("#lpenceresi");
var tahtaEl = tahta[0]; 
if(sayfa==0){
  if (tahtaEl) {
        tahtaEl.scrollTop = tahtaEl.scrollHeight;
    }
}
else
{
  if (tahtaEl) {
        tahtaEl.scrollTop = 0;
    }
}
}
}
window.addEventListener('message', function(event) {
 try{ 
  console.log(event);
    }
catch(e){}
}, false);
function kokey(gelen)
{
var akmt = gelen.altkmt; 
var bilgi = gelen.param;
if(akmt=="SKOR")
{
$("#modalOkeySkor").addClass("show");
$("#modalOkeySkor").find("#DlgButonKapat").off("click");
$("#modalOkeySkor").find("#DlgButonKapat").on("click",function(){$("#modalOkeySkor").removeClass("show");});
var htm = '<div class="OkeySkorMax FontK"><table class="OkeySkorTablo"><tbody>';
for(i=0;i<bilgi.length;i++)
{
P = bilgi[i];
htm+= '<tr><td style="width: 10px;">';
if(i==0) htm+= '#';
if(P.t == "1")
{
htm+= '<b>T</b>';	
htm+= '</td><td><b>'+P.p1+'</b></td><td><b>'+P.p2+'</b></td><td><b>'+P.p3+'</b></td><td><b>'+P.p4+'</b></td></tr>';		
}
else
{
if(i>0) htm+= ''+i+'';
htm+= '</td><td>'+P.p1+'</td><td>'+P.p2+'</td><td>'+P.p3+'</td><td>'+P.p4+'</td></tr>';	
}
}
htm+= '</tbody></table></div>';
$("#modalOkeySkor").find("#description").html(htm);
return;
}
if(akmt=="ELSAYI")
{
for(i=0;i<bilgi.length;i++)
{ 	
var P = bilgi[i];
var bmasa = null;
if("undefined" !== typeof mydata.masadata[P.no]) bmasa = mydata.masadata[P.no];
if(bmasa==null)return;
var html = '<div class="RenkOyunTurDonuluyor Yazilar OrtaFont">*** '+P.kim+' Tur D�n�yor.</div>';
$(mydata.pencere["masa"+P.no]).find("#MasaKacinciElDiv").removeClass("Gizli");
$(mydata.pencere["masa"+P.no]).find("#MasaKacinciElDiv").html(P.sayi+". EL");
}
}
if(akmt=="TURDONUYOR")
{
for(i=0;i<bilgi.length;i++)
{ 	
var P = bilgi[i];
var bmasa = null;
if("undefined" !== typeof mydata.masadata[P.no]) bmasa = mydata.masadata[P.no];
if(bmasa==null)return;
var html = '<div class="RenkOyunTurDonuluyor Yazilar OrtaFont">*** '+P.kim+' Tur D�n�yor.</div>';
$(mydata.pencere["masa"+P.no]).find("#MasaYaziTahtasi").append(html);
masascrl(P.no);	
}
}
if(akmt=="CIFTEGIDIYOR")
{
for(i=0;i<bilgi.length;i++)
{ 	
var P = bilgi[i];
var bmasa = null;
if("undefined" !== typeof mydata.masadata[P.no]) bmasa = mydata.masadata[P.no];
if(bmasa==null)return;
var html = '<div class="RenkOyunCifteGidiliyor Yazilar OrtaFont">*** '+P.kim+' �ifte Gidiyor.</div>';
$(mydata.pencere["masa"+P.no]).find("#MasaYaziTahtasi").append(html);
masascrl(P.no);	
}
}
if(akmt=="ALINANPUANLAR")
{
for(var i=0;i<bilgi.length;i++)
{
P = bilgi[i];
if(P.otipi === "101" && window.Mtr101 && typeof window.Mtr101.pointsNotice === "function" && !window.Mtr101.pointsNotice(P)) continue;
if(P.otipi === "TAV" && window.MtrTavla && !window.MtrTavla.pointsNotice(P)) continue;
if(P.otipi === "PST" && window.MtrPisti && typeof window.MtrPisti.pointsNotice === "function" && !window.MtrPisti.pointsNotice(P)) continue;
var dueclass = '';
var htm = "*** [";
var dtext = (P.due == "1") ? "D�ello" : "Al�nan Puanlar";
if(P.due == "1" )dueclass = 'due';
var etk = (P.etk && P.etk != "" ) ? " (Etkinlik " + P.etk +")" : "";
htm += dtext + " - "+P.no+"] ";
if("undefined" !== typeof P.n1 && null != P.n1)
{
var gm = "";
var gk=""
if(P.p1>0)gk="(Kazand�)";
if(P.p1<0)gk="(Kaybetti)";
if(P.g1=="1")gm = " (Gold �ye)";
if(P.g1=="2")gm = " (Yetkili)";
htm+= P.n1	+ gk + " =&gt; "+P.p1+" Puan"+gm; 
}
if("undefined" !== typeof P.n2 && null != P.n2)
{
var gm = "";
var gk=""
if(P.p2>0)gk="(Kazand�)";
if(P.p2<0)gk="(Kaybetti)";	
if(P.g2=="1")gm = " (Gold �ye)";
if(P.g2=="2")gm = " (Yetkili)";	
htm+= ", "+P.n2	+ gk+ " =&gt; "+P.p2+" Puan"+gm; 
}
if("undefined" !== typeof P.n3 && null != P.n3)
{
var gm = "";
var gk=""
if(P.p3>0)gk="(Kazand�)";
if(P.p3<0)gk="(Kaybetti)";	
if(P.g3=="1")gm = " (Gold �ye)";
if(P.g3=="2")gm = " (Yetkili)";	
htm+= ", "+P.n3	+ gk + " =&gt; "+P.p3+" Puan"+gm; 
}
if("undefined" !== typeof P.n4 && null != P.n4)
{
var gm = "";
var gk=""
if(P.p4>0)gk="(Kazand�)";
if(P.p4<0)gk="(Kaybetti)";	
if(P.g4=="1")gm = " (Gold �ye)";
if(P.g4=="2")gm = " (Yetkili)";	
htm+= ", "+P.n4	+ gk + " =&gt; "+P.p4+" Puan"+gm; 
}
var oyunEtiketi = P.otipi === "OKY" ? " (Okey)" : P.otipi === "BTK" ? " (Batak)" : P.otipi === "101" ? " (101 Okey)" : P.otipi === "PST" ? " (Pi\u015Fti)" : P.otipi === "TAV" ? " (Tavla)" : "";
var html = '<div class="RenkAlinanPuanSalon Yazilar OrtaFont '+dueclass+'">'+htm + etk + oyunEtiketi + '</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();
if(P.otipi !== "101" && P.otipi !== "PST" && P.otipi !== "TAV" && $(mydata.pencere["masa"+P.no]).length>0)
{
$(mydata.pencere["masa"+P.no]).find("#MasaYaziTahtasi").append(html);
masascrl(P.no);
}
}
}
if(akmt=="ACILANEL")
{
for(i=0;i<bilgi.length;i++)
{
try{
mydata.masadata[bilgi[i].no].maser.stop();
}
catch(e){};
if(i==0)
{	
var masadiv = $(mydata.masalard["masa_"+bilgi[i].no]); 
if(masadiv.length<1)return;
var masalar = mydata.masalar.filter(function(s){return strInt(s.no) === strInt(bilgi[i].no)});	
if(masalar.length<1)return;
var mdiv = mydata.pencere["masa"+bilgi[i].no];
if(!mdiv)return;
var byer = null;
var uyer = bilgi[i].ind;
var masavar=0;
var masadata = mydata.masadata[bilgi[i].no];
if (typeof masadata === "undefined" || masadata === null || masadata.P == 0) return;
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
$("#modalOkeyAcilanEl").addClass("show");
$("#modalOkeyAcilanEl").find(".OkeyTasBoyutuAcilanEl").css("background-image", "url('" + baseUrlA + "res/okey/tbos.png?ver="+Mtrv97+"')");
var teks = bilgi[i].kim+", elini ";
if(bilgi[i].okey == "1")teks+= "-kafa atarak- ";
if(bilgi[i].okey == "2")teks+= "-�ift okeyle- ";
if(bilgi[i].renk == "1")teks+= "-renkli olarak- ";
if(bilgi[i].cift == "1")teks+= "-�iftten- ";
teks+="a�t�.";
$("#modalOkeyAcilanEl").find("#Mtr78").html(teks);
$("#modalOkeyAcilanEl").find("#DlgButonTamam").off("click");
$("#modalOkeyAcilanEl").find("#DlgButonTamam").on("click",function(){$("#modalOkeyAcilanEl").removeClass("show");});
var tas = baseUrlA + "res/okey/t"+Ktaslar[bilgi[i].bit]+ ".png?ver="+Mtrv97+"";
$("#modalOkeyAcilanEl").find("#Nesne14").css('background-image', 'url('+tas+')');
var tyer = 0;
}
else
{
if(i==3)tyer = 15;
if("undefined" !== typeof bilgi[i].t1 && null !== bilgi[i].t1)
{
var tas = baseUrlA + "res/okey/t"+Ktaslar[bilgi[i].t1]+ ".png?ver="+Mtrv97+"";	
$("#modalOkeyAcilanEl").find("#Nesne"+tyer).css('background-image', 'url('+tas+')');	
tyer++;
}	
if("undefined" !== typeof bilgi[i].t2 && null !== bilgi[i].t2)
{
var tas = baseUrlA + "res/okey/t"+Ktaslar[bilgi[i].t2]+ ".png?ver="+Mtrv97+"";	
$("#modalOkeyAcilanEl").find("#Nesne"+tyer).css('background-image', 'url('+tas+')');	
tyer++;
}	
if("undefined" !== typeof bilgi[i].t3 && null !== bilgi[i].t3)
{
var tas = baseUrlA + "res/okey/t"+Ktaslar[bilgi[i].t3]+ ".png?ver="+Mtrv97+"";	
$("#modalOkeyAcilanEl").find("#Nesne"+tyer).css('background-image', 'url('+tas+')');	
tyer++;
}	
if("undefined" !== typeof bilgi[i].t4 && null !== bilgi[i].t4)
{
var tas = baseUrlA + "res/okey/t"+Ktaslar[bilgi[i].t4]+ ".png?ver="+Mtrv97+"";	
$("#modalOkeyAcilanEl").find("#Nesne"+tyer).css('background-image', 'url('+tas+')');	
tyer++;
}	
if("undefined" !== typeof bilgi[i].t5 && null !== bilgi[i].t5)
{
var tas = baseUrlA + "res/okey/t"+Ktaslar[bilgi[i].t5]+ ".png?ver="+Mtrv97+"";	
$("#modalOkeyAcilanEl").find("#Nesne"+tyer).css('background-image', 'url('+tas+')');	
tyer++;
}	
tyer++;	
}
var htm = "*** "+teks;
var html = '<div class="RenkGostergeGosterildi Yazilar OrtaFont">'+htm+'</div>';
if($(mydata.pencere["masa"+bilgi[i].no]).length>0)
{
$(mydata.pencere["masa"+bilgi[i].no]).find("#MasaYaziTahtasi").append(html);
masascrl(bilgi[i].no);
}
}
return;
}
if(akmt=="SIRA")
{
for(i=0;i<bilgi.length;i++)
{
var masadiv = $(mydata.masalard["masa_"+bilgi[i].no]);   
var masalar = mydata.masalar.filter(function(s){return strInt(s.no) === strInt(bilgi[i].no)});	
if(masalar.length<1)return;
var mdiv = mydata.pencere["masa"+bilgi[i].no];
if(!mdiv)return;
var byer = null;
var uyer = bilgi[i].ind;
var masavar=0;
var masadata = mydata.masadata[bilgi[i].no];
if(!masadata)return;
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
mdiv.find("div.MasaNickOrtak").removeClass("MasaRenkAktif");
if(masaTipi(masadata)=="BTK")
{
mdiv.find("#BatakSiraSizdeDiv").addClass("Gizli");	
}
else
{
mdiv.find("#OkeyOrtaTaslar").removeClass("MasaRenkSiraSizde");

}
if(byer != null)
{
var uyer = strInt(uyer);
var byer = strInt(byer);
var myer = (uyer-byer);
if(myer<0) {myer=myer+4;}
if(myer==0)
{
if(masaTipi(masadata)=="BTK")
{
mdiv.find("#BatakSiraSizdeDiv").removeClass("Gizli");		
}
else
{
mdiv.find("#OkeyOrtaTaslar").addClass("MasaRenkSiraSizde");
}
if(mydata.lobidata.ses=="0")
{
document.getElementById("sesSiraSizde").play();
}
}
if(myer==1)
{
mdiv.find("#MasaNickSag").addClass("MasaRenkAktif");
}
if(myer==2)
{
mdiv.find("#MasaNickUst").addClass("MasaRenkAktif");
}
if(myer==3)
{
mdiv.find("#MasaNickSol").addClass("MasaRenkAktif");
}
}
mydata.masadata[bilgi[i].no].maser.sira = bilgi[i].ind;
mydata.masadata[bilgi[i].no].maser.ms=strInt(bilgi[i].sure)*10;
mydata.masadata[bilgi[i].no].maser.start();
SureB(bilgi[i].no,bilgi[i].ind,bilgi[i].sure)
}
}
if(akmt=="ATILANSONTASLAR")
{
for(i=0;i<bilgi.length;i++)
{
var masadiv = $(mydata.masalard["masa_"+bilgi[i].no]);   
var masalar = mydata.masalar.filter(function(s){return strInt(s.no) === strInt(bilgi[i].no)});	
if(masalar.length<1)return;
var mdiv = mydata.pencere["masa"+bilgi[i].no];
if(!mdiv)return;
var byer = null;
var masavar=0;
var masadata = mydata.masadata[bilgi[i].no];
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
if(byer != null)
{
var myer = byer;
var p1 = baseUrlA + "res/okey/tarka.png?ver="+Mtrv97+"";
var p2 = baseUrlA + "res/okey/tarka.png?ver="+Mtrv97+""; 
var p3 = baseUrlA + "res/okey/tarka.png?ver="+Mtrv97+"";
var p4 = baseUrlA + "res/okey/tarka.png?ver="+Mtrv97+"";
if(bilgi[i].p1 != "-1")
{
var p1 = baseUrlA + "res/okey/t"+Ktaslar[bilgi[i].p1]+ ".png?ver="+Mtrv97+"";
}
if(bilgi[i].p2 != "-1")
{
var p2 = baseUrlA + "res/okey/t"+Ktaslar[bilgi[i].p2]+ ".png?ver="+Mtrv97+"";
}
if(bilgi[i].p3 != "-1")
{
var p3 = baseUrlA + "res/okey/t"+Ktaslar[bilgi[i].p3]+ ".png?ver="+Mtrv97+"";
}
if(bilgi[i].p4 != "-1")
{
var p4 = baseUrlA + "res/okey/t"+Ktaslar[bilgi[i].p4]+ ".png?ver="+Mtrv97+"";
}
if(myer==0)
{
mdiv.find("#OkeyTasAlaniAt").css("background-image","url('"+p1+ "'");	
mdiv.find("#OkeyTasAlaniAl2").css("background-image","url('"+p2+ "'");	
mdiv.find("#OkeyTasAlaniAl1").css("background-image","url('"+p3+ "'");	
mdiv.find("#OkeyTasAlaniAl").css("background-image","url('"+p4+ "'");
if(bilgi[i].p4 == "-1")
{
mdiv.find("#OkeyTasAlaniAl").hide();
}
else
{
mdiv.find("#OkeyTasAlaniAl").show();	
}
}	
if(myer==1)
{
mdiv.find("#OkeyTasAlaniAt").css("background-image","url('"+p2+ "'");	
mdiv.find("#OkeyTasAlaniAl2").css("background-image","url('"+p3+ "'");	
mdiv.find("#OkeyTasAlaniAl1").css("background-image","url('"+p4+ "'");	
mdiv.find("#OkeyTasAlaniAl").css("background-image","url('"+p1+ "'");	
if(bilgi[i].p1 == "-1")
{
mdiv.find("#OkeyTasAlaniAl").hide();
}
else
{
mdiv.find("#OkeyTasAlaniAl").show();	
}
}	
if(myer==2)
{
mdiv.find("#OkeyTasAlaniAt").css("background-image","url('"+p3+ "'");	
mdiv.find("#OkeyTasAlaniAl2").css("background-image","url('"+p4+ "'");	
mdiv.find("#OkeyTasAlaniAl1").css("background-image","url('"+p1+ "'");	
mdiv.find("#OkeyTasAlaniAl").css("background-image","url('"+p2+ "'");	
if(bilgi[i].p2 == "-1")
{
mdiv.find("#OkeyTasAlaniAl").hide();
}
else
{
mdiv.find("#OkeyTasAlaniAl").show();	
}
}
if(myer==3)
{
mdiv.find("#OkeyTasAlaniAt").css("background-image","url('"+p4+ "'");	
mdiv.find("#OkeyTasAlaniAl2").css("background-image","url('"+p1+ "'");	
mdiv.find("#OkeyTasAlaniAl1").css("background-image","url('"+p2+ "'");	
mdiv.find("#OkeyTasAlaniAl").css("background-image","url('"+p3+ "'");
if(bilgi[i].p3 == "-1")
{
mdiv.find("#OkeyTasAlaniAl").hide();
}
else
{
mdiv.find("#OkeyTasAlaniAl").show();	
}
}
}
}
return;
}
if(akmt=="TASALDI")
{
for(i=0;i<bilgi.length;i++)
{
var masadiv = $(mydata.masalard["masa_"+bilgi[i].no]);   
var masalar = mydata.masalar.filter(function(s){return strInt(s.no) === strInt(bilgi[i].no)});	
if(masalar.length<1)return;
var mdiv = mydata.pencere["masa"+bilgi[i].no];
if(!mdiv)return;
var byer = null;
var uyer = bilgi[i].ind;
var masavar=0;
var masadata = mydata.masadata[bilgi[i].no];
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
if(byer != null)
{
var uyer = strInt(uyer);
var byer = strInt(byer);
var myer = (uyer-byer);
if(myer<0) {myer=myer+4;}
if(bilgi[i].oncekitas != "-1")
{
var ts = baseUrlA + "res/okey/t"+Ktaslar[bilgi[i].oncekitas]+ ".png?ver="+Mtrv97+"";
}
else
{
var ts = baseUrlA + "res/okey/tarka.png?ver="+Mtrv97+"";	
}
if(myer==0)
{
mdiv.find("#OkeyTasAlaniAl").css("background-image","url('"+ts+ "'");
if(bilgi[i].oncekitas == "-1")
{
mdiv.find("#OkeyTasAlaniAl").hide();
}
else
{
mdiv.find("#OkeyTasAlaniAl").show();	
}
}	
if(myer==1)
{
mdiv.find("#OkeyTasAlaniAt").css("background-image","url('"+ts+ "'");	
}	
if(myer==2)
{
mdiv.find("#OkeyTasAlaniAl2").css("background-image","url('"+ts+ "'");	
}
if(myer==3)
{
mdiv.find("#OkeyTasAlaniAl1").css("background-image","url('"+ts+ "'");	
}
}
}
return;
}
if (akmt == "TASAL" || akmt == "TASCEK") {
    var P = bilgi[0];
    P.nesne = strInt(P.nesne);
    var masalar = mydata.masalar.filter(function(s) { return strInt(s.no) === strInt(P.no); });
	 if (masalar.length < 1) return;
    var mdiv = null;
    if ($(mydata.pencere["masa" + P.no]).length > 0) {
        mdiv = $(mydata.pencere["masa" + P.no]);
    }
    if (!mdiv || mdiv.length<1) return;
    var masadata = mydata.masadata[P.no];
    if (typeof masadata === "undefined" || masadata === null || masadata.P == 0) return;
	if (masadata.P != 1)return;
    var tss = strInt(P.tas);
    if (!Number.isInteger(tss) || tss<0 || tss>105 || !Array.isArray(masadata.taslars) ||
        masadata.taslars.some(t=>t===tss) || masadata.taslars.filter(t=>t!=null).length!==14) return;
    var tsUrl = "";
    if (tss == masadata.okey || tss == (masadata.okey + 52)) {
        tsUrl = baseUrlA + "res/okey/tokey.png?ver=" + Mtrv97;
    } else {
        tsUrl = baseUrlA + "res/okey/t" + Ktaslar[tss] + ".png?ver=" + Mtrv97;
    }
    if (P.nesne < 0) {
        for (var ft = 0; ft < 30; ft++) {
            if ((typeof masadata.taslars[ft] === "undefined" || masadata.taslars[ft] === null) &&
                mdiv.find("#Nesne" + ft).hasClass("OkeyTaslarBos")) {
                P.nesne = ft;
                break;
            }
        }
    }
    if (P.nesne >= 0) {
        var tasiKoy = function(index, url, tasDegeri) {
            var $el = mdiv.find("#Nesne" + index);
            $el.css("background-image", "url('" + url + "')")
               .removeClass("OkeyTaslarBos")
               .addClass("OkeyTaslar");
            masadata.taslars[index] = tasDegeri;
        };
        if (typeof masadata.taslars[P.nesne] === "undefined" || masadata.taslars[P.nesne] === null) {
            tasiKoy(P.nesne, tsUrl, tss);
        } 
        else {
            var bid = P.nesne;
            var bosid = null;
            var basla = (bid > 14) ? 15 : 0;
            var bitir = (bid > 14) ? 30 : 15;
            for (var a = bid; a < bitir; a++) {
                if (typeof masadata.taslars[a] === "undefined" || masadata.taslars[a] === null) {
                    bosid = a;
                    break;
                }
            }
            if (bosid === null) {
                for (var a = bid; a >= basla; a--) {
                    if (typeof masadata.taslars[a] === "undefined" || masadata.taslars[a] === null) {
                        bosid = a;
                        break;
                    }
                }
            }
            if (bosid !== null) {
                if (bosid > bid) {
                    for (var a = bosid; a > bid; a--) {
                        var $prev = mdiv.find("#Nesne" + (a - 1));
                        var $curr = mdiv.find("#Nesne" + a);
                        $curr.attr({ "style": $prev.attr("style"), "class": $prev.attr("class") });
                        masadata.taslars[a] = masadata.taslars[a - 1];
                    }
                } else {
                    for (var a = bosid; a < bid; a++) {
                        var $next = mdiv.find("#Nesne" + (a + 1));
                        var $curr = mdiv.find("#Nesne" + a);
                        $curr.attr({ "style": $next.attr("style"), "class": $next.attr("class") });
                        masadata.taslars[a] = masadata.taslars[a + 1];
                    }
                }
                tasiKoy(P.nesne, tsUrl, tss);
            }
        }
    }
    if (mydata.lobidata.ses == "0") {
        if (akmt == "TASAL") document.getElementById("sesTasAl").play();
        else if (akmt == "TASCEK") document.getElementById("sesTasCek").play();
    }
    
    return;
}
if (akmt == "TASAT") {
    var P = bilgi[0];
    P.no = strInt(P.no);
    var masaVarMi = mydata.masalar.some(function(s) { return strInt(s.no) === P.no; });
    if (!masaVarMi) return;
    var mdiv = $(mydata.pencere["masa" + P.no]);
    if (!mdiv || mdiv.length<1) return;
    var masadata = mydata.masadata[P.no];
    if (typeof masadata === "undefined" || masadata === null) return;
	var byer = strInt(masadata.yer);
    var uyer = strInt(P.ind);       
    var tss = strInt(P.tas);        
    var myer = uyer - byer;
    if (myer < 0) myer += 4;
    var tsUrl = baseUrlA + "res/okey/t" + Ktaslar[tss] + ".png?ver=" + Mtrv97;
    if (myer == 0 && masadata.P == 1) {
        mdiv.find("#OkeyTasAlaniAt").css("background-image", "url('" + tsUrl + "')");
        for (var k in masadata.taslars) {
            if (masadata.taslars.hasOwnProperty(k) && strInt(masadata.taslars[k]) === tss) {
                var $tasNesne = mdiv.find("#Nesne" + k);
                $tasNesne.css("background-image", "url(" + baseUrlA + "res/okey/tbos.png?ver=" + Mtrv97 + ")")
                         .removeClass("OkeyTaslar")
                         .addClass("OkeyTaslarBos");
                masadata.taslars[k] = null;
                return; 
            }
        }
    }
    else {
        var hedefID = "";
        if (myer === 1) {
            hedefID = "#OkeyTasAlaniAl2";
        } 
        else if (myer === 2) {
            hedefID = "#OkeyTasAlaniAl1";
        } 
        else if (myer === 3) {
            hedefID = "#OkeyTasAlaniAl"; 
            mdiv.find(hedefID).show();   
        }

        if (hedefID !== "") {
            mdiv.find(hedefID).css("background-image", "url('" + tsUrl + "')");
        }
    }

    return;
}
if(akmt=="GOSTERGEGOS")
{
var P = bilgi[0];
var htm = "*** "+P.kim+" G�sterge Yapt�.";
var html = '<div class="RenkGostergeGosterildi Yazilar OrtaFont">'+htm+'</div>';
if($(mydata.pencere["masa"+P.no]).length>0)
{
$(mydata.pencere["masa"+P.no]).find("#MasaYaziTahtasi").append(html);
masascrl(P.no);
}
}
if(akmt=="GOSTERGE")
{
for(i=0;i<bilgi.length;i++)
{
var masadiv = $(mydata.masalard["masa_"+bilgi[i].no]);   
var masalar = mydata.masalar.filter(function(s){return strInt(s.no) === strInt(bilgi[i].no)});	
if(masalar.length<1)return;
var mdiv = mydata.pencere["masa"+bilgi[i].no];
if(!mdiv)return;
var byer = null;
var uyer = null;
var masavar=0;
bilgi[i].gos = strInt(bilgi[i].gos);
var masadata = mydata.masadata[bilgi[i].no];
masadata.acilan = bilgi[i].gos;
var okey  = strInt(masadata.acilan)+1;
if(okey==13)okey=0;
if(okey==26)okey=13;
if(okey==39)okey=26;
if(okey==52)okey=39;
if(okey==65)okey=52;
if(okey==78)okey=65;
if(okey==91)okey=78;
if(okey==104)okey=91;
if(okey>51)okey=(okey-52);
masadata.okey = okey;
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
var ts = baseUrlA + "res/okey/t"+Ktaslar[bilgi[i].gos]+ ".png?ver="+Mtrv97+"";
mdiv.find("#OkeyTasAlaniGosterge").css("background-image","url('"+ts+ "'");
mdiv.find("#OkeyTasAlaniGosterge").show();
mdiv.find("#OkeyTasAlaniCek").show();
}
return;
}	
if(akmt=="ORTATASSAYI")
{
for(i=0;i<bilgi.length;i++)
{
if($(mydata.pencere["masa"+bilgi[i].no]).length>0)mdiv = $(mydata.pencere["masa"+bilgi[i].no]);
mdiv.find("#OkeyTasSay").html(bilgi[i].say);
}
return;
}
if (akmt == "TASLARINIZ") {
    bilgi.forEach(function(item) {
        var masadata = mydata.masadata[item.no];
		if (typeof masadata === "undefined" || masadata === null || masadata.P == 0) return;
		var mdiv = $(mydata.pencere["masa" + item.no]);
        if (mdiv.length<1) return;
        var yeniTaslar = String(item.tas || '').trim().split(/\s+/).map(Number);
        if (![14,15].includes(yeniTaslar.length) || new Set(yeniTaslar).size !== yeniTaslar.length ||
            yeniTaslar.some(t=>!Number.isInteger(t)||t<0||t>105)) {
            console.warn('[Okey gecersiz el paketi]', item.no, item.tas);
            return;
        }
        mdiv.find("#OkeyIstakaOrtaDiv .OkeyTasBoyutu")
            .css("background-image", "url('" + baseUrlA + "res/okey/tbos.png?ver=" + Mtrv97 + "')")
            .removeClass("OkeyTaslar OkeySeciliTas")
            .css("z-index", "")
            .addClass("OkeyTaslarBos");
        var taslarStr = yeniTaslar;
        
        var nesne = 0;
        masadata.taslars = [];
        for (var a = 0; a < taslarStr.length; a++) {
            if (taslarStr[a] === "" || taslarStr[a] === null) continue;
            var tss = strInt(taslarStr[a]);
            var tsUrl = "";
            if (tss == masadata.okey || tss == (masadata.okey + 52)) {
                tsUrl = baseUrlA + "res/okey/tokey.png?ver=" + Mtrv97;
            } else {
                tsUrl = baseUrlA + "res/okey/t" + Ktaslar[tss] + ".png?ver=" + Mtrv97;
            }
            mdiv.find("#Nesne" + nesne)
                .css("background-image", "url('" + tsUrl + "')")
                .removeClass("OkeyTaslarBos")
                .addClass("OkeyTaslar");
            masadata.taslars[nesne] = tss;
            nesne++;
            if (nesne > 6 && nesne < 10) nesne = 15;
        }
        mdiv.find("#OkeyTasAlaniAt, #OkeyTasAlaniAl, #OkeyTasAlaniAl1, #OkeyTasAlaniAl2").show();
    });

    return;
}
}

// V57: Acik es eli. Yalniz sunucunun ESACIK paketindeki kartlar gosterilir.
function batakEsSecenek57(root,id,anchor,checked){
    var input=root.find('#'+id);
    if(!input.length){
        var label=$('<label class="FormAyarLbl FGenY Hand"></label>');
        input=$('<input type="checkbox" class="OrtaFont">').attr('id',id).attr('name',id);
        label.append(input,document.createTextNode(' E\u015fli'));root.find(anchor).closest('label').after(label);
        if(!label.parent().length)root.append(label);
    }
    input.prop('checked',!!checked).closest('label').removeClass('Gizli').show();
    return input;
}
// V63: Esin acik eli varken masa bazinda PC sohbetini kapat, oyun alanini buyut.
function batakEsSohbet63(div,no,aktif){
    var root=div.find('#MasaIcerikDiv').first(), ust=root.find('#MasaBatakUst').first();
    if(!root.length||!ust.length)return;
    var once=root.hasClass('batak-es63-alan');
    if(!aktif){
        if(!once)return;
        root.removeClass('batak-es63-alan batak-es63-sohbet');
        root.find('.batak-es63-buton').remove();
    }else{
        if(once)return; // Kart paketleri, kullanicinin sohbet tercihini sifirlamaz.
        if(!document.getElementById('batak-es63-style')){
            $('<style id="batak-es63-style">').text(
                '.batak-es63-buton{display:none!important;}' +
                'body:not(.IlkMobil) .batak-es63-alan #MasaBatakUst{height:100%!important;top:0!important;}' +
                'body:not(.IlkMobil) .batak-es63-alan #MasaOkeyAlt{display:none!important;}' +
                'body:not(.IlkMobil) .batak-es63-alan.batak-es63-sohbet #MasaOkeyAlt{display:block!important;position:absolute!important;left:0;right:0;bottom:0;width:100%!important;height:clamp(155px,31%,300px)!important;z-index:20;box-sizing:border-box;}' +
                'body:not(.IlkMobil) .batak-es63-alan.batak-es63-sohbet #MasaMesajContainer{display:block!important;position:relative!important;width:75%!important;height:100%!important;}' +
                'body:not(.IlkMobil) .batak-es63-alan.batak-es63-sohbet #MasaNickContainer{display:block!important;position:relative!important;width:25%!important;height:100%!important;}' +
                'body:not(.IlkMobil) .batak-es63-alan.batak-es63-sohbet #MasaYaziAlani{display:flex!important;flex-direction:column;position:relative!important;height:100%!important;min-height:0;}' +
                'body:not(.IlkMobil) .batak-es63-alan.batak-es63-sohbet #MasaYaziTahtasi{flex:1 1 0;min-height:0;height:auto!important;overflow-y:auto;}' +
                'body:not(.IlkMobil) .batak-es63-alan.batak-es63-sohbet #YaziKutusuMasa{flex:0 0 auto;}' +
                'body:not(.IlkMobil) .batak-es63-alan #MasaPanelSag{z-index:25!important;}' +
                'body:not(.IlkMobil) .batak-es63-alan .batak-es63-buton{display:block!important;margin:3px 0 3px auto;cursor:pointer;}' +
                'body:not(.IlkMobil) .batak-es63-alan.batak-es63-sohbet .batak-es63-buton{box-shadow:0 0 0 2px #ffe17b inset;}'
            ).appendTo('head');
        }
        root.addClass('batak-es63-alan');
        var btn=$('<button type="button" class="batak-es63-buton butonMasaSag butonYesil btn butonIcon" aria-label="Sohbeti a\u00e7" title="Sohbeti a\u00e7" aria-expanded="false"><i class="bi bi-chat-fill" aria-hidden="true"></i></button>');
        var menu=root.find('#MasaPanelSag').first();
        if(menu.length)menu.prepend(btn);
        else root.prepend(btn);
        btn.on('click',function(){
            var acik=!root.hasClass('batak-es63-sohbet');
            root.toggleClass('batak-es63-sohbet',acik);
            var yazi=acik?'Sohbeti kapat':'Sohbeti a\u00e7';
            btn.attr({'aria-expanded':String(acik),'aria-label':yazi,'title':yazi});
            if(acik&&typeof masascrl==='function')masascrl(no);
        });
    }
    // Sadece gorunen masa icin, acilis/kapanista boyutlari yeniden hesapla.
    if(!mydata.isM&&!div.hasClass('Gizli')&&div.is(':visible')&&typeof dizayn==='function'){
        var node=root[0];
        if(!node.__batakEs63Raf)node.__batakEs63Raf=window.requestAnimationFrame(function(){
            node.__batakEs63Raf=0;
            if(node.isConnected&&!div.hasClass('Gizli')&&div.is(':visible'))dizayn();
        });
    }
}
function batakEsPanel57(item){
    var m=mydata.masadata&&mydata.masadata[item.no], div=$(mydata.pencere['masa'+item.no]);
    if(!m||!div.length||!div.find('#BatakAltKartDis').length)return;
    var old=m.batakEs57, panel=div.find('.batak-es57-panel'), own=div.find('#BatakAltKartDis');
    if(!item.acik){
        m.batakEs57=null;panel.remove();own.removeClass('batak-es57-kilit');batakEsSohbet63(div,item.no,false);return;
    }
    m.batakEs57=item;
    if(!document.getElementById('batak-es57-style')){
        $('<style id="batak-es57-style">').text(
          '.batak-es57-panel{box-sizing:border-box;max-width:96%;width:max-content;margin:3px auto 6px;padding:3px 6px;background:#10354d;border:1px solid #65bbdf;border-radius:8px;color:white;text-align:center;}' +
          '.batak-es57-panel .batak-es57-label{font-weight:bold;font-size:clamp(10px,2.2vw,15px);line-height:1.2;margin:0 0 3px;}' +
          '.batak-es57-kartlar{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:2px;}' +
          '.batak-es57-kart{appearance:none;padding:0;border:0;background:transparent;border-radius:3px;width:clamp(20px,5.6vw,56px);aspect-ratio:100/145;background-size:100% 100%;background-repeat:no-repeat;flex:0 0 auto;}' +
          '.batak-es57-kart:disabled{opacity:1;cursor:default;}.batak-es57-kart:not(:disabled){cursor:pointer;box-shadow:0 0 0 1px #ffd55a;}.batak-es57-kart:not(:disabled):active{transform:translateY(-3px);}' +
          '.batak-es57-kilit{pointer-events:none;}.batak-es57-panel.batak-es57-sira{border-color:#ffd55a;box-shadow:0 0 5px #ffd55a;}' +
          '@media(max-width:540px) and (orientation:portrait){.batak-es57-kart{width:clamp(25px,10.5vw,50px);}.batak-es57-kartlar{max-width:390px;}}' +
          '@media(max-height:480px) and (orientation:landscape){.batak-es57-kart{width:clamp(19px,7vh,36px);}.batak-es57-panel{margin:1px auto 2px;padding:1px 3px;}.batak-es57-panel .batak-es57-label{font-size:11px;}}'
        ).appendTo('head');
    }
    var oyuncu=Number(m.P)===1&&Number(m.i)!==1, yer=Number(m.yer), alan=Number(item.alan), es=Number(item.es);
    var esSirasi=oyuncu&&yer===alan&&Number(item.sira)===es&&item.oynanabilir===true;
    var kendiSirasi=oyuncu&&yer!==es&&Number(item.sira)===yer&&item.oynanabilir===true;
    own.toggleClass('batak-es57-kilit',!kendiSirasi);
    if(!panel.length){
        panel=$('<div class="batak-es57-panel"><div class="batak-es57-label"></div><div class="batak-es57-kartlar"></div></div>');
        own.before(panel);
    }
    panel.toggleClass('batak-es57-sira',esSirasi);
    var label=oyuncu&&yer===es?'Kartlar\u0131n\u0131z\u0131 ihaleyi alan e\u015finiz oynuyor':oyuncu&&yer===alan?(esSirasi?'E\u015finizin kartlar\u0131 - s\u0131ra sizde':'E\u015finizin a\u00e7\u0131k kartlar\u0131'):(String(item.nick||'')+' - a\u00e7\u0131k kartlar');
    if(panel.find('.batak-es57-label').text()!==label)panel.find('.batak-es57-label').text(label);
    var cards=panel.find('.batak-es57-kartlar'), list=Array.isArray(item.kartlar)?item.kartlar.map(Number).filter(function(k){return Number.isInteger(k)&&k>=0&&k<52&&typeof Kkartlar[k]!=='undefined';}):[];
    // Esin kendi eli zaten altta: ayni kartlari iki kez cizme.
    if(oyuncu&&yer===es)list=[];
    if(list.length)batakEsSohbet63(div,item.no,true);
    list.sort(function(a,b){var rank=function(x){return Math.floor(x/13)*20+(x%13===0?14:x%13+1);};return rank(a)-rank(b);});
    var existing=new Map();cards.children().each(function(){existing.set(Number(this.dataset.kart),this);});
    var desired=list.map(function(k){
        var node=existing.get(k);existing.delete(k);
        if(!node){node=document.createElement('button');node.type='button';node.className='batak-es57-kart';node.dataset.kart=k;node.setAttribute('aria-label',String(Kkartlar[k]));node.style.backgroundImage='url("'+baseUrlA+'resx/kart52/'+Kkartlar[k]+'.png?ver='+Mtrv97+'")';
          node.onclick=function(){var mm=mydata.masadata[item.no],x=mm&&mm.batakEs57;if(!x||Number(mm.P)!==1||Number(mm.yer)!==Number(x.alan)||Number(x.sira)!==Number(x.es)||!x.oynanabilir||this.disabled)return;ws.send(jsy({proto:skomuter,veri:[{prm:'BATAK'},{prm:'KARTAT'},{prm:item.no},{prm:String(k)}]}));};
        }
        node.disabled=!esSirasi;return node;
    });
    existing.forEach(function(n){n.remove();});desired.forEach(function(n,i){if(cards[0].children[i]!==n)cards[0].insertBefore(n,cards[0].children[i]||null);});
    if(esSirasi&&(!old||Number(old.sira)!==es||!old.oynanabilir)){
        if(mydata.lobidata&&String(mydata.lobidata.ses)==='0'){var ses=document.getElementById('sesSiraSizde');if(ses)try{var pr=ses.play();if(pr&&pr.catch)pr.catch(function(){});}catch(e){}}
    }
}

function kbatak(gelen)
{
var akmt = gelen.altkmt; 
var bilgi = gelen.param;
if(akmt==="ESACIK"){(bilgi||[]).forEach(batakEsPanel57);return;}
if(akmt==="MASASIFIRLA"){(bilgi||[]).forEach(function(x){batakEsPanel57({no:x.no,acik:false});});return;}
if(akmt=="OYUNBITTI")
{
bilgi.forEach(function(item)
{
if("undefined" === typeof mydata.masadata[item.no] && null === mydata.masadata[item.no])return;
if(mydata.masadata[item.no])mydata.masadata[item.no].batakKartlar57=[];
batakEsPanel57({no:item.no,acik:false});
zmesaj(item.no,"Oyun Bitti.","4000");
if($(mydata.pencere["masa"+item.no]).length>0)mdiv = $(mydata.pencere["masa"+item.no]);
if(mydata.masadata[item.no].op==mydata.kull)
{	
}
var ts = baseUrlA + "resx/kart52/bosarka.png?ver="+Mtrv97+"";	
mdiv.find("#golge_index").remove();
mdiv.find("#MasaButonOtoPilot").prop("checked",false);
mdiv.find("#MasaButonOtoPilot").find(".otopilot").removeClass("on").addClass("off");
mdiv.find("#BatakOrtaKartAlt").css("background-image","url('"+ ts+"')");
mdiv.find("#BatakOrtaKartSol").css("background-image","url('"+ ts+"')");
mdiv.find("#BatakOrtaKartSag").css("background-image","url('"+ ts+"')");
mdiv.find("#BatakOrtaKartUst").css("background-image","url('"+ ts+"')");
mdiv.find("#BatakOrtaKartAlt").css("z-index","1");
mdiv.find("#BatakOrtaKartUst").css("z-index","1");
mdiv.find("#BatakOrtaKartSag").css("z-index","1");
mdiv.find("#BatakOrtaKartSol").css("z-index","1");
mdiv.find("#BatakSiraSizdeDiv").addClass("Gizli");
mdiv.find("#MasaKacinciElDiv").addClass("Gizli");
mdiv.find("div.MasaNickOrtak").removeClass("MasaRenkAktif");
mdiv.find("#BatakAltKartSay").html("0");
mdiv.find("#BatakUstKartSay").html("0");
mdiv.find("#BatakSolKartSay").html("0");
mdiv.find("#BatakSagKartSay").html("0");
mdiv.find("#SecilenKozDivDis").addClass("Gizli");
for(ia=0;ia<14;ia++)
{
mdiv.find("#BatakAltKart"+ia).css("background-image","url('" + baseUrlA + "resx/kart52/arkakirmizi.png?ver="+Mtrv97+"')");
mdiv.find("#BatakAltKartKapla"+ia).show();	
}
var html = '<div class="RenkMasaAyarDegisti Yazilar OrtaFont">*** Oyun Bitti.</div>';
mdiv.find("#MasaYaziTahtasi").append(html);	
masascrl(item.no);
});
return;
}



if(akmt=="KARTLARINIZ")
{
for(i=0;i<bilgi.length;i++)
{
if("undefined" === typeof mydata.masadata[bilgi[i].no] && null === mydata.masadata[bilgi[i].no] && mydata.masadata[bilgi[i].no].i != 1)return;
var mdiv = mydata.pencere["masa"+bilgi[i].no];
if(!mdiv)return;
var M = bilgi[i];	
var kartlar = String(M.tas||"").split(" ");
if(String(M.tip)==="1")batakEsPanel57({no:M.no,acik:false});
kartlar = kartlar.sort(function(d,f){
var at = strInt(d);
var bt = strInt(f);
if(at < 13) at = at+400; 
if(at > 12 && at < 26) at = at+200; 
if(at > 25 && at < 39) at = at+100; 
if(at > 38 && at < 53) at = at+300; 
if(at == 400 || at == 126 || at == 213 || at == 339) at = at+50;
if(bt < 13) bt = bt+400; 
if(bt > 12 && bt < 26) bt = bt+200; 
if(bt > 25 && bt < 39) bt = bt+100; 
if(bt > 38 && bt < 53) bt = bt+300; 
if(bt == 400 || bt == 126 || bt == 213 || bt == 339) bt = bt+50;
return at - bt;
});
mdiv.find("#BatakAltKartSay").html("0");
mdiv.find("#BatakUstKartSay").html("0");
mdiv.find("#BatakSolKartSay").html("0");
mdiv.find("#BatakSagKartSay").html("0");
mdiv.find("#SecilenKozDivDis").addClass("Gizli");
var nesne =0;
var masadata = mydata.masadata[bilgi[i].no];
if(!masadata)return;
masadata.batakKartlar57=[];

for(kb=0;kb<13;kb++)
{
mdiv.find("#BatakAltKartKapla"+kb).hide();	
}



kartlar.forEach(function(karta)
{
if(karta != "")
{	
var tsi = Kkartlar[karta];
var ts = baseUrlA + "resx/kart52/"+tsi+".png";
mdiv.find("#BatakAltKart"+nesne).attr("style","background-image: url("+ ts+"?ver="+Mtrv97+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;");
mdiv.find("#BatakAltKartKapla"+nesne).show();
mdiv.find("#BatakAltKartKapla"+nesne).attr("style","visibility: visible;");
mdiv.find("#BatakAltKart"+nesne).off("click");
mdiv.find("#BatakAltKart"+nesne).on("click",function(){
var es57=masadata.batakEs57;if(es57&&(Number(masadata.yer)===Number(es57.es)||Number(masadata.yer)!==Number(es57.sira)||!es57.oynanabilir))return;
var gdata = { "proto": skomuter , "veri": [{"prm":"BATAK"},{"prm":"KARTAT"},{"prm":M.no},{"prm":strC(karta)}]};
ws.send(jsy(gdata));
});		
masadata.batakKartlar57[nesne] = karta;	
nesne++;
}
});
}
}
if(akmt=="ALAN")
{
    bilgi.forEach(function(item)
    {
        setTimeout(function(){	
            var masadiv = $(mydata.masalard["masa_"+item.no]);
            var masalar = mydata.masalar.filter(function(s){return strInt(s.no) == strInt(item.no)});	
            if(masalar.length<1)return;
            var mdiv = mydata.pencere["masa"+item.no];
if(!mdiv)return;
            var byer = null;
            var uyer = item.ind;
            var masavar=0;
            var tss = strInt(item.kart);
            var masadata = mydata.masadata[item.no];
            if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
            
            if(byer != null)
            {
                var uyer = strInt(uyer);
                var byer = strInt(byer);
                var myer = (uyer-byer);
                if(myer<0) {myer=myer+4;}

                mdiv.append($('<div>',{id:'golge_index',style:"position:absolute;z-index:9999;"}));
                var golge = mdiv.find("#golge_index"); 
                golge.html(mdiv.find("#BatakOrtaKartlar").clone());
                
                var cekalan = mdiv.find("#BatakOrtaKartlar").offset();
                if (!cekalan) {
                    console.error("Ba�lang�� pozisyonu (BatakOrtaKartlar) al�namad�.");
                    golge.remove();
                    return;
                }
                golge.offset(cekalan); 
                var ts = baseUrlA + "resx/kart52/bosarka.png";	
                mdiv.find("#BatakOrtaKartAlt").css("background-image","url('"+ ts+"?ver="+Mtrv97+"')");
                mdiv.find("#BatakOrtaKartSol").css("background-image","url('"+ ts+"?ver="+Mtrv97+"')");
                mdiv.find("#BatakOrtaKartSag").css("background-image","url('"+ ts+"?ver="+Mtrv97+"')");
                mdiv.find("#BatakOrtaKartUst").css("background-image","url('"+ ts+"?ver="+Mtrv97+"')");
                mdiv.find("#BatakOrtaKartAlt").css("z-index","1");
                mdiv.find("#BatakOrtaKartUst").css("z-index","1");
                mdiv.find("#BatakOrtaKartSag").css("z-index","1");
                mdiv.find("#BatakOrtaKartSol").css("z-index","1");
                var targetElement = null;
                if(myer==0) { 
                    targetElement = mdiv.find("#BatakAltKartSay");
                } else if(myer==3) {
                    targetElement = mdiv.find("#BatakSolKartSay");
                } else if(myer==2) {
                    targetElement = mdiv.find("#BatakUstKartSay");
                } else if(myer==1) {
                    targetElement = mdiv.find("#BatakSagKartSay");
                }

                if(targetElement && targetElement.length > 0) {
                    var gitalan = targetElement.offset();
                    
                    if(!gitalan) {
                        console.error("Hedef pozisyon (" + targetElement.attr('id') + ") al�namad�.");
                        golge.remove();
                        return;
                    }

                       golge.animate({
                        top: gitalan.top,    
                        left: gitalan.left,  
                        opacity: 0.3,        
                        width: targetElement.width(),
                        height: targetElement.height()
                    }, 500, 'swing', function() {
                        golge.remove();
                        targetElement.html(item.t); 
                    });
                    
                } else {
                    console.warn("Animasyon hedefi bulunamad�. myer=" + myer);
                    golge.remove();
                }
            }

        },1E3);		
    })
}
if(akmt=="KOZSEC")
{
bilgi.forEach(function(item)	
{
if($(mydata.pencere["masa"+item.no]).length>0)mdiv = $(mydata.pencere["masa"+item.no]);		
mdiv.find("#BatakDlgIhaleKozSec").removeClass("Gizli");
var tps = $(".BatakKartAlaniIc").height();
mdiv.find("#DlgBatakBtnKozMaca").off("click");	
mdiv.find("#DlgBatakBtnKozMaca").on("click",function(){
var gdata = { "proto": skomuter , "veri": [{"prm":"BATAK"},{"prm":"KOZSEC"},{"prm":item.no},{"prm":"ma"}]};
ws.send(jsy(gdata));
})
mdiv.find("#DlgBatakBtnKozKupa").off("click");	
mdiv.find("#DlgBatakBtnKozKupa").on("click",function(){
var gdata = { "proto": skomuter , "veri": [{"prm":"BATAK"},{"prm":"KOZSEC"},{"prm":item.no},{"prm":"ku"}]};
ws.send(jsy(gdata));
})
mdiv.find("#DlgBatakBtnKozSinek").off("click");	
mdiv.find("#DlgBatakBtnKozSinek").on("click",function(){
var gdata = { "proto": skomuter , "veri": [{"prm":"BATAK"},{"prm":"KOZSEC"},{"prm":item.no},{"prm":"si"}]};
ws.send(jsy(gdata));
})
mdiv.find("#DlgBatakBtnKozKaro").off("click");	
mdiv.find("#DlgBatakBtnKozKaro").on("click",function(){
var gdata = { "proto": skomuter , "veri": [{"prm":"BATAK"},{"prm":"KOZSEC"},{"prm":item.no},{"prm":"ka"}]};
ws.send(jsy(gdata));
})
	
});	
}

if(akmt=="KACELALIR")
{
bilgi.forEach(function(item)	
{
if($(mydata.pencere["masa"+item.no]).length>0)mdiv = $(mydata.pencere["masa"+item.no]);	
var bdiv = mdiv.find("#BatakDlgElKacAlir");
bdiv.find("#BatakDlgElKacAlirSkor div").attr("class","butonYesil IconB butonIconbi bi-2-circle");

bdiv.removeClass("Gizli");
bdiv.find("#DlgBatakBtnElAlmaz").off("click");
bdiv.find("#DlgBatakBtnElAlmaz").on("click",function(){
var gdata = { "proto": skomuter , "veri": [{"prm":"BATAK"},{"prm":"ELALIR"},{"prm":item.no},{"prm":"0"}]};
ws.send(jsy(gdata));
});
for(btni=1;btni<14;btni++)
{
var btnf = function(btnb){	
var btnD = 	bdiv.find("#DlgBatakBtn"+btnb)
btnD.off("click");	
btnD.on("click",function(){
var gdata = { "proto": skomuter , "veri": [{"prm":"BATAK"},{"prm":"ELALIR"},{"prm":item.no},{"prm":strC(btnb)}]};
ws.send(jsy(gdata));
});		
}
btnf(btni);
}	
});	
}
if(akmt=="IHALES")
{
bilgi.forEach(function(item)	
{
if($(mydata.pencere["masa"+item.no]).length>0)mdiv = $(mydata.pencere["masa"+item.no]);	
var bdiv = mdiv.find("#BatakDlgIhaleyeGir");
bdiv.find("#BatakDlgElKacAlirSkor div").attr("class","butonYesil IconB butonIconbi bi-2-circle");

bdiv.removeClass("Gizli");
bdiv.find("#DlgBatakBtnPas").off("click");
bdiv.find("#DlgBatakBtnPas").on("click",function(){
var gdata = { "proto": skomuter , "veri": [{"prm":"BATAK"},{"prm":"IHALE"},{"prm":item.no},{"prm":"0"}]};
ws.send(jsy(gdata));
});
var iskor = strInt(item.skr);
for(btni=5;btni<14;btni++)
{
var btnf = function(btnb){	
var btnD = 	bdiv.find("#DlgBatakBtn"+btnb);
btnD.removeClass("butonMavi");
btnD.removeClass("butonKirmizi");
btnD.off("click");
if(btnb > iskor)
{
btnD.addClass("butonMavi");	
btnD.on("click",function(){
var gdata = { "proto": skomuter , "veri": [{"prm":"BATAK"},{"prm":"IHALE"},{"prm":item.no},{"prm":strC(btnb)}]};
ws.send(jsy(gdata));
});		
}
else
{
btnD.addClass("butonKirmizi");
}
}
btnf(btni);
}	
});	
}
if(akmt=="IHALE")
{
bilgi.forEach(function(item)	
{

var mdiv = mydata.pencere["masa"+item.no];
if(!mdiv)return;
var byer = null;
var uyer = item.ind;
var masavar=0;
var tss = strInt(item.kart);
var masadata = mydata.masadata[item.no];
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
var bdiv = mdiv.find("#BatakDlgIhaleyeGir");
bdiv.addClass("Gizli");
if(byer != null)
{
var uyer = strInt(uyer);
var byer = strInt(byer);
var myer = (uyer-byer);
if(myer<0) {myer=myer+4;}
if(strInt(item.koz)>0)
{
var dr = "0/"+item.koz;
}
else
{
var dr = "PAS";	
}
if(myer==0)
{
mdiv.find("#BatakAltKartSay").html(	dr );
}
if(myer==3)
{
mdiv.find("#BatakSolKartSay").html(	dr );
}	
if(myer==2)
{
mdiv.find("#BatakUstKartSay").html(	dr );
}
if(myer==1)
{
mdiv.find("#BatakSagKartSay").html( dr );
}
}
var htk = item.koz+" Dedi";
if(item.koz == "0")htk = "PAS";
var html = '<div class="RenkMasaAyarDegisti Yazilar OrtaFont">'+nduzelt(item.kull)+ ', '+htk+' dedi.</div>';
mdiv.find("#MasaYaziTahtasi").append(html);	
masascrl(item.no);

	
});
}	
if(akmt=="ELALIR")
{
bilgi.forEach(function(item)	
{

var mdiv = mydata.pencere["masa"+item.no];
if(!mdiv)return;
var byer = null;
var uyer = item.ind;
var masavar=0;
var tss = strInt(item.kart);
var masadata = mydata.masadata[item.no];
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
var bdiv = mdiv.find("#BatakDlgElKacAlir");
bdiv.addClass("Gizli");
if(byer != null)
{
var uyer = strInt(uyer);
var byer = strInt(byer);
var myer = (uyer-byer);
if(myer<0) {myer=myer+4;}
var dr = "0/"+item.koz;
if(myer==0)
{
mdiv.find("#BatakAltKartSay").html(	dr );
}
if(myer==3)
{
mdiv.find("#BatakSolKartSay").html(	dr );
}	
if(myer==2)
{
mdiv.find("#BatakUstKartSay").html(	dr );
}
if(myer==1)
{
mdiv.find("#BatakSagKartSay").html( dr );
}
}
var htk = item.koz+" El al�r";
if(item.koz == "0")htk = "El almaz";
var html = '<div class="RenkMasaAyarDegisti Yazilar OrtaFont">'+nduzelt(item.kull)+ ', '+htk+' dedi.</div>';
mdiv.find("#MasaYaziTahtasi").append(html);	
masascrl(item.no);

	
});
}
if(akmt=="ELGUNCELLE")
{
bilgi.forEach(function(item)	
{
var byer = null;
if($(mydata.pencere["masa"+item.no]).length>0)mdiv = $(mydata.pencere["masa"+item.no]);
var masadata = mydata.masadata[item.no];
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
if(byer == null)return;
for(iat = 0;iat<item.str.length;iat++)
{
var uyer = item.str[iat].ind;
var txte = "";
if(item.tip=="2")
{
txte = ""+item.str[iat].a+"/"+item.str[iat].i+"";	
}	
else
{
if(item.str[iat].i != "0")
{	
txte = ""+item.str[iat].a+"/"+item.str[iat].i+"";	
}
else
{
txte = ""+item.str[iat].a+"";		
}	
}

var uyer = strInt(uyer);
var byer = strInt(byer);
var myer = (uyer-byer);
if(myer<0) {myer=myer+4;}
if(myer==0)
{
mdiv.find("#BatakAltKartSay").html(txte);
}
if(myer==3)
{
mdiv.find("#BatakSolKartSay").html(txte);
}	
if(myer==2)
{

mdiv.find("#BatakUstKartSay").html(txte);
}
if(myer==1)
{
mdiv.find("#BatakSagKartSay").html(txte);
}
}
});
}
	
if(akmt=="KOZSECILI")
{
bilgi.forEach(function(item)	
{
if($(mydata.pencere["masa"+item.no]).length>0)mdiv = $(mydata.pencere["masa"+item.no]);	
mdiv.find("#BatakDlgIhaleKozSec").addClass("Gizli");	
mdiv.find("#SecilenKozDivDis").removeClass("Gizli");
if(item.koz=="ma")ts="IcoMaca",koz = "Ma�a";
if(item.koz=="ka")ts="IcoKaro",koz="Karo";
if(item.koz=="ku")ts="IcoKupa",koz="Kupa";
if(item.koz=="si")ts="IcoSinek",koz="Sinek";
ts= baseUrlA + "resx/kart52/"+ts+".png?ver="+Mtrv97;
mdiv.find("#SecilenKozDiv").attr("style","background-image: url("+ts+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;z-index:1");
var html = '<div class="RenkMasaAyarDegisti Yazilar OrtaFont">'+nduzelt(item.kull)+' Koz '+koz+' dedi.</div>';
mdiv.find("#MasaYaziTahtasi").append(html);	
masascrl(item.no);
})
}
if(akmt=="KOZ")
{
bilgi.forEach(function(item)	
{
if($(mydata.pencere["masa"+item.no]).length>0)mdiv = $(mydata.pencere["masa"+item.no]);	
if(mdiv.length<1)return;
mdiv.find("#SecilenKozDivDis").removeClass("Gizli");
if(item.koz=="ma")ts="IcoMaca",koz = "Ma�a";
if(item.koz=="ka")ts="IcoKaro",koz="Karo";
if(item.koz=="ku")ts="IcoKupa",koz="Kupa";
if(item.koz=="si")ts="IcoSinek",koz="Sinek";
ts= baseUrlA + "resx/kart52/"+ts+".png?ver="+Mtrv97;
mdiv.find("#SecilenKozDiv").attr("style","background-image: url("+ts+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;z-index:1");
})
}
if(akmt=="KARTAT")
{
bilgi.forEach(function(item)	
{
var masadiv = $(mydata.masalard["masa_"+item.no]);   
var masalar = mydata.masalar.filter(function(s){return strInt(s.no) == strInt(item.no)});	
if(masalar.length<1)return;
var mdiv = mydata.pencere["masa"+item.no];
if(!mdiv)return;
var byer = null;
var uyer = item.ind;
var masavar=0;
var tss = strInt(item.kart);
if(tss != "-1"){
var masadata = mydata.masadata[item.no];
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
if(byer != null)
{
var uyer = strInt(uyer);
var byer = strInt(byer);
var myer = (uyer-byer);
if(myer<0) {myer=myer+4;}
var ts = baseUrlA + "resx/kart52/"+Kkartlar[tss]+ ".png?ver="+Mtrv97+"";

if(myer==0)
{
mdiv.find("#BatakOrtaKartAlt").css("background-image"," url('"+ ts+"')");	
mdiv.find("#BatakOrtaKartAlt").css("z-index",item.yerd+"00");
if(item.tip!="0" && masadata.i != 1)
{
for(k=0;k<(masadata.batakKartlar57||[]).length;k++)
{
if("undefined" !== typeof (masadata.batakKartlar57||[])[k] && strInt((masadata.batakKartlar57||[])[k]) == strInt(tss) && (masadata.batakKartlar57||[])[k] != "")
{
mdiv.find("#BatakAltKart"+k).attr("style","background-image:url(" + baseUrlA + "resx/kart52/arkakirmizi.png?ver="+Mtrv97+"); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;");	
mdiv.find("#BatakAltKartKapla"+k).hide();
delete (masadata.batakKartlar57||[])[k];
break;
}	
}
}
}	
if(myer==1)
{
mdiv.find("#BatakOrtaKartSag").css("background-image"," url('"+ ts+"')");	
mdiv.find("#BatakOrtaKartSag").css("z-index",item.yerd+"00");
}	
if(myer==2)
{
mdiv.find("#BatakOrtaKartUst").css("background-image"," url('"+ ts+"')");	
mdiv.find("#BatakOrtaKartUst").css("z-index",item.yerd+"00");

}
if(myer==3)
{
mdiv.find("#BatakOrtaKartSol").css("background-image"," url('"+ ts+"')");	
mdiv.find("#BatakOrtaKartSol").css("z-index",item.yerd+"00");		
}
}
}
});
}
}
function kuser(gelen)
{
var akmt = gelen.altkmt; 
var bilgi = gelen.param;
if(akmt=="OTOPING")
{
P = bilgi[0];
var tpn = new Date().getTime();	
var pping = ((tpn - P.sure)/ 1E3);
var pping = parseFloat(Math.round(100 * pping) / 300).toFixed(2);
$("#AnaPingDiv").html("Ping: "+pping); 
setTimeout(function(){
var tpn = new Date().getTime();	  
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"OTOPING"},{"prm":tpn}]}));
ws.ping();
},10000);
return;
}
if(akmt=="SIFREYANLIS")
{
P = bilgi[0];

//setCookie("SiteN","",-3600); 
//setCookie("SiteP","",-3600);
var data = "Komut=CIKIS";
veriall(data,null); 


dialoguyari("Ba�lant� Bilgilerinizde hata olu�tu, yeniden giri� yap�n.","Ba�lant� Sa�lanamad�",function(){
	
if(device == "Android")
{
location.href = "oyun.php";	
}
else{
top.location.href = "/"
}
});
wss.close();
return;
}
if(akmt=="NICKSUSDURUM")
{
for(i=0;i<bilgi.length;i++)
{
P = bilgi[i];
var bus = $(mydata.usersd[P.kull]);
if(P.durum=="1"){
bus.find("#SalonNickListeSusImg").removeClass("Gizli");
}
else
{
bus.find("#SalonNickListeSusImg").addClass("Gizli");	
}
}
}
if(akmt=="ETKINLIKLISTESI")
{
    var htm = '';
    var gunIsimleri = ['Paz', 'Pzt', 'Sal', '�ar', 'Per', 'Cum', 'Cmt'];

    bilgi.forEach(function(item) {
        var aktifGunler = [];

        for (var i = 0; i <= 6; i++)
        {
            if (item['g' + i] == 1 || item['g' + i] === '1')
            {
                aktifGunler.push(gunIsimleri[i]);
            }
        }
var oyunturu = '';
var oyuntipi = item.oyuntipi;
if(oyuntipi == 0)oyunturu=['OKY','BTK','101','PST','TAV'].filter(lobiOyunIzinli).map(function(t){return {OKY:'Okey',BTK:'Batak','101':'101 Okey',PST:'Pi\u015fti',TAV:'Tavla'}[t];}).join(', ');	
if(oyuntipi == 1)oyunturu="Okey";
if(oyuntipi == 2)oyunturu="Batak";
if(oyuntipi == 3)oyunturu="101 Okey";
if(oyuntipi == 4)oyunturu="Pi\u015fti";
if(oyuntipi == 5)oyunturu="Tavla";		

        var gunlerMetni = aktifGunler.length > 0
            ? aktifGunler.join(', ')
            : 'Belirtilmedi';

        var etkinlikAdi =  'Puan Zaman�';
      
        var durumIbare = (item.aktif == 1 || item.aktif === '1')
            ? '<span style="background-color:#28a745; color:#fff; padding:3px 8px; border-radius:12px; font-size:11px; font-weight:bold; display:inline-block; margin-left:5px;">' +
                '<i class="bi bi-fire"></i> AKT�F / DEVAM ED�YOR</span>'
            : '<span style="background-color:#6c757d; color:#fff; padding:3px 8px; border-radius:12px; font-size:11px; font-weight:bold; display:inline-block; margin-left:5px;">' +
                '<i class="bi bi-clock"></i> Yak�nda</span>';

        var puanMetni = '';

        if(item.puanturu == 'arti' || item.puanturu === 'arti')
        {
            puanMetni =
                '<span style="color:#d9534f; font-weight:bold;">+' +
                item.puandegeri +
                ' Puan</span>';
        }
        else
        {
            puanMetni =
                '<span style="color:#d9534f; font-weight:bold;">' +
                item.puandegeri +
                ' Kat Puan</span>';
        }

        var masaEsliMetni = 'T�m�';

        if(item.masaesli == 1 || item.masaesli === '1')
            masaEsliMetni = 'E�li';
        else if(item.masaesli == 2 || item.masaesli === '2')
            masaEsliMetni = 'E�siz';

        var masaRenkliMetni = 'T�m�';

        if(item.masarenkli == 1 || item.masarenkli === '1')
            masaRenkliMetni = Number(item.oyuntipi)===3?'Katlamal\u0131':'Renkli';
        else if(item.masarenkli == 2 || item.masarenkli === '2')
            masaRenkliMetni = Number(item.oyuntipi)===3?'Katlamas\u0131z':'Renksiz';
        var masaGostergeMetni = 'T�m�';

        if(item.masagosterge == 1 || item.masagosterge === '1')
            masaGostergeMetni = 'G�stergeli';
        else if(item.masagosterge == 2 || item.masagosterge === '2')
            masaGostergeMetni = 'G�stergesiz';
        var masaElMetni = 'T�m�';

        if(item.masael != undefined &&
           item.masael != null &&
           item.masael !== '' &&
           item.masael !== '0')
        {
            masaElMetni = Number(item.masael)===0?'T\u00fcm\u00fc':item.masael + ' El';
        }
        var masaSartlari = [];

        if(masaEsliMetni !== 'T�m�')
            masaSartlari.push(masaEsliMetni);

        if(masaRenkliMetni !== 'T�m�')
            masaSartlari.push(masaRenkliMetni);

        if(masaGostergeMetni !== 'T�m�')
            masaSartlari.push(masaGostergeMetni);

        if(masaElMetni !== 'T�m�')
            masaSartlari.push(masaElMetni);


        var masaSartlariMetni = masaSartlari.length > 0
    ? masaSartlari.join(' � ')
    : 'T�m�';
        
        htm +='<div style="text-align:left; border-bottom:1px dashed #ccc; padding-bottom:10px; margin-bottom:10px;">' +
                '<b>Etkinlik Ad� : </b> ' +
                etkinlikAdi + ' ' +
                durumIbare +
                '<br>' +

                '<b>Etkinlik G�nleri : </b> ' +
                gunlerMetni +
                '<br>' +

                '<b>Etkinlik Oyunlar� : </b> ' +
                oyunturu +
                '<br>' +

                '<b>Etkinlik Saati : </b> ' +
                item.ezaman +
                '<br>' +

                '<b>Etkinlik S�resi : </b> ' +
                item.kacsaat +
                ' Saat Boyunca' +
                '<br>' +

                '<b>Etkinlik Puan� : </b> ' +
                puanMetni +
                '<br>' +

                '<b>Masa �artlar� : </b> ' +
                '<span style="color:#337ab7; font-weight:bold;">' +
                masaSartlariMetni +
                '</span>' +

            '</div>';
    });

    if(htm == '')
        htm = '<div style="text-align:left">Planlanan Etkinlik Hen�z Yok</div>';

    var d = {
        "baslik":"Etkinlik Listesi",
        "icerik":htm
    };

    window.DialogGoster(
        d,
        {
            "yazi":"Tamam",
            "islev":function(){
                $("#extramodal").find("#DlgButonKapat").click();
            }
        }
    );

    return;
}



if(akmt=="YMASA")
{
P = bilgi[0];
var htm = '<div id="Dlgicerik">'+P.no+' numaral� masada yar�m kalm�� oyununuz var,<br> Oyuna devam etmek ister misiniz?</div>'; 
dialogonay(htm,"Onay Sorusu",function(){
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"OTUR"},{"prm":P.no},{"prm":P.yer}]};
ws.send(jsy(gdata));	
}); 
if(mydata.lobidata.ses=="0")
{
document.getElementById("sesDavetGelen").play();
}
return;    
}
if(akmt=="AYMASA")
{
P = bilgi[0];
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"OTUR"},{"prm":P.no},{"prm":P.yer}]};
ws.send(jsy(gdata));	
return;    
}
if(akmt=="FREND")
{
P = bilgi[0];
if(mydata.engelist.some(s => s.kim == P.kim))return;
dialogonay(P.kim+" Size arkada� iste�i g�nderdi, kabul ediyor musunuz?","Arkada�l�k �ste�i",function()
{
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"FRENDONAY"},{"prm":P.kim}]}));	
});
if(mydata.lobidata.ses=="0")
{
document.getElementById("sesBildirim").play();
}
}

if (akmt == "AMESAJG") {
    var bild = 0;
    var tabild = 0;
    var batchSize = 20; 

    function processBatch(startIndex) {
        var endIndex = Math.min(startIndex + batchSize, bilgi.length);

        for (var index = startIndex; index < endIndex; index++) {
            var item = bilgi[index];
            if (!item || !mydata.aoda || !mydata.aoda[item.odano] || !aodaSesYetki122(item.odano)) continue;

            if ("undefined" != typeof item.vrm && null != item.vrm) {
                tabild = 1;
                mydata.aoda[item.odano].id = strInt(item.sonmesaj);
                if ("undefined" != typeof item.temizle && 0 < strInt(item.temizle)) {
                    var html = '<div class="RenkSohbetTemizlendi Yazilar OrtaFont">*** Mesaj Ge�mi�i Temizlendi.</div>';
                    $(mydata.pencere["admin" + item.odano]).find("#OzelYaziTahtasi").html(html);
                }
            } else {
                if (item.resim != "") {
                    item.mesaj = '<img src="' + baseUrlA + 'resupload/' + item.resim + '?ver=gif" class="upimage" id="upimage" />';
                }
                adminyaz(item);

                try {
					  if (tabild === 0) {
	var myNickLower = "@" + mydata.kull.toLowerCase();
    var msgLower = item.mesaj.toLowerCase();
	var mesaj = item.mesaj;
    if (msgLower.includes(myNickLower) || (" " + msgLower + " ").includes(" @herkes ")) {
                        var bld = "*** <span class='bildirimNick'>" + item.kim + "</span> Odada sizden bahsetti : <span class='bildirimMsg'>" + item.mesaj + "</span>";
                        $(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append("<div class='RenkNickMesajBildirimSatiri Yazilar OrtaFont FontYaziO'><span>" + bld + " </span></div>");
                        for (di in mydata.pencere) {
                            if (di.indexOf("private") > -1) {
                                $(mydata.pencere[di]).find("#OzelYaziTahtasi").append("<div class='RenkNickMesajBildirimSatiri Yazilar OrtaFont FontYaziO'><span>" + bld + " </span></div>");
                                ozelscrl(di);
                            }
                            if (di.indexOf("masa") > -1) {
                                $(mydata.pencere[di]).find("#MasaYaziTahtasi").append("<div class='RenkNickMesajBildirimSatiri Yazilar OrtaFont FontYaziO'><span>" + bld + " </span></div>");
                                masascrl(di);
                            }
							if (di.indexOf("admin") > -1) {
                               // $(mydata.pencere[di]).find("#OzelYaziTahtasi").append("<div class='RenkNickMesajBildirimSatiri Yazilar OrtaFont FontYaziO'><span>" + bld + " </span></div>");
                               // admscrl(di);
                            }
                        }
                        var d = new Date();
                        var saat = d.getHours();
                        var dakika = d.getMinutes();
                        if (dakika < 10) dakika = "0" + dakika;
                        if (saat < 10) saat = "0" + saat;
                        var zaman = saat + ":" + dakika;
                        mesaj = mesaj.split('"').join("'");
                        var bld1 = '<div class="SalonBildirimSatiri BildirimSatiriOrtak OrtaFont" msj="' + mesaj + '" time="' + zaman + '" kull="' + item.kim + '">[' + zaman + '] ' + item.kim + ' Odada sizden bahsetti.</div>';
                        $("#AnaUstBildirimDlgAlt").find("#AnaUstBildirimDlgBos").addClass("Gizli");
                        $("#AnaUstBildirimDlgAlt").find("#AnaUstBildirimDlgDivDis").removeClass("Gizli");
                        $("#AnaUstBildirimDlgAlt").find("#AnaUstBildirimDlgIcerik").append(bld1);
                        if ($("#AnaUstBildirimDlgAlt").hasClass("Gizli")) $("#AnaButonBildirimler").find("#AnaButonBildirimlerYV").show();
                        if (mydata.lobidata.ses == "0") {
                            document.getElementById("sesBildirim").play();
                            lobiscrl();
                        }
                    }
					}
                } catch (e) { console.log(e) }

                if (index === bilgi.length - 1) {
                    mydata.aoda[item.odano].sid = strInt(item.id);
                    admscrl(item.odano);
                    if (mydata.tablar["admin" + item.odano].hasClass("tabAktif")) {
                        ws.send(jsy({ "proto": "Mtr697", "veri": [{ "prm": "USER" }, { "prm": "AMESAJO" }, { "prm": item.odano }, { "prm": item.id }] }));
                    }
                }

                if (item.id > mydata.aoda[item.odano].id && bild == 0) {
                    try {
                        if (!mydata.tablar["admin" + item.odano].hasClass("tabAktif")) {
                            mydata.tablar["admin" + item.odano].addClass("tabYeniVeri");
                            if (mydata.lobidata.ses == "0") {
                                //document.getElementById("sesMesaj").play();
                            }
                        }
                    } catch (e) { }
                    bild = 1;
                }
            }
        }

        if (endIndex < bilgi.length) {
            setTimeout(() => processBatch(endIndex), 0);
        }
    }

    processBatch(0);
}
if(akmt=="AMESAJT")
{
var bild=0;	
bilgi.forEach(function(item,index)
{
var html = '<div class="RenkSohbetTemizlendi Yazilar OrtaFont" >*** Mesaj Ge�mi�i Temizlendi.</div>';
$(mydata.pencere["admin"+item.odano]).find("#OzelYaziTahtasi").html(html);
});
}
if(akmt=="AMESAJS")
{
var bild=0;	
bilgi.forEach(function(item,index)
{
$(mydata.pencere["admin"+item.odano]).find(".sonid"+item.id).remove();
});
}
if(akmt=="AGIRIS1")
{
var P = bilgi[0];
if("undefined" === typeof mydata.ausers)return;	
bilgi = bilgi.sort(function(a,b){
if(a.yetki != b.yetki){return strInt(b.yetki) - strInt(a.yetki)}
if(a.prem != b.prem && strInt(a.yetki)<1) {return strInt(b.prem) - strInt(a.prem)}
atitle = a.kull;
btitle = b.kull;
return atitle.localeCompare(btitle,'tr');
});
mydata.ausers[P.no] = bilgi;
var fragm = document.createDocumentFragment();
bilgi.forEach(function(item,index)
{
var M = userekle(item);
M.classList.add("uid"+item.uid);
M.querySelector("#SalonNickListeRozetDiv").remove();
M.querySelector("#SalonNickListePuanStr").remove();
M.querySelector("#SalonNickListeMasaDiv").remove();
M.querySelector("#SalonNickListeMasaStr").remove();
$(mydata.pencere["admin"+item.no]).find("#SalonNickler").find(".uid"+item.uid).remove();
fragm.appendChild(M);
});
$(mydata.pencere["admin"+P.no]).find("#SalonNickler").html(fragm);
}


if(akmt=="AGIRIS")
{
bilgi.forEach(function(item,index)
{
if("undefined" === typeof mydata.ausers)return;	
if("undefined" === typeof mydata.ausers[item.no])return;
if($(mydata.pencere["admin"+item.no]).find("#SalonNickler").find(".uid"+item.uid).length>0)return;	
mydata.ausers[item.no] = mydata.ausers[item.no].filter((s) => s.uid!=item.uid);
mydata.ausers[item.no].push(item);
mydata.ausers[item.no] = mydata.ausers[item.no].sort(function(a,b){
if(a.yetki != b.yetki){return strInt(b.yetki) - strInt(a.yetki)}
if(a.prem != b.prem && strInt(a.yetki)<1) {return strInt(b.prem) - strInt(a.prem)}
atitle = a.kull;
btitle = b.kull;
return atitle.localeCompare(btitle,'tr');
});
var eqX = 0;
for(a=0;a<mydata.ausers[item.no].length;a++)
{
if(mydata.ausers[item.no][a].uid==item.uid)
{
eqX = a;    
break;    
}
}
var M = userekle(item);
M.classList.add("uid"+item.uid);
M.querySelector("#SalonNickListeRozetDiv").remove();
M.querySelector("#SalonNickListePuanStr").remove();
M.querySelector("#SalonNickListeMasaDiv").remove();
M.querySelector("#SalonNickListeMasaStr").remove();
if(eqX<1)
{
$(mydata.pencere["admin"+item.no]).find("#SalonNickler").prepend(M);
}
else if(eqX>(mydata.ausers[item.no].length-2))
{
$(mydata.pencere["admin"+item.no]).find("#SalonNickler").append(M);
}
else
{
$(M).insertBefore($(mydata.pencere["admin"+item.no]).find("#SalonNickler").find(".SalonNickListeTekil").eq(eqX));	
}

var ytk = '';
if(strInt(item.prem)>0 )
{
var pd = mydata.premduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(item.prem)});
if(pd)ytk = " ("+pd.str+")";
}
if(strInt(item.yetki)>0)
{
var pd = mydata.adminduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(item.yetki)});
if(pd)ytk = " ("+pd.str+")";
}
});
}
if(akmt=="ACIKIS")
{
bilgi.forEach(function(item,index)
{
if("undefined" === typeof mydata.ausers[item.no])return;	
mydata.ausers[item.no] = mydata.ausers[item.no].filter((s) => s.uid!=item.uid);
$(mydata.pencere["admin"+item.no]).find("#SalonNickler").find(".uid"+item.uid).remove();
//var html = '<div class="RenkKullCikis Yazilar OrtaFont">*** '+nduzelt(item.kull)+' odadan ��k�� yapt�.</div>';    
//$(mydata.pencere["admin"+item.no]).find("#OzelYaziTahtasi").append(html);
//admscrl(item.no);
});
}
if(akmt=="SIKAYETMASA")
{
if(strInt(mydata.lobidata.yetkis)<2)return;	
P = bilgi[0];
ozelac(P.kull,0);
var MsjT = '<div class="RenkSikayetSatiri Yazilar OrtaFont">#########################<br>';
if(P.msgt<1)
{
MsjT+= '** Masa mesaj� bo�.<br>';
}
else
{
MsjT+= '** Masa mesajlar�.<br>';	
for(i=1;i<bilgi.length;i++)
{
MsjT+=bilgi[i].msg+'<br>';	
}
}
MsjT+= '-- Tarih : '+P.tarih+'<br>-- '+P.no+' numaral� masa �ikayeti.<br>';
MsjT+= '<div id="sikayet'+P.no+'" class="butonYesil butonText OrtaFont">Masay� �zle</div><br>#########################<br></div>';
$(mydata.pencere["private"+P.kull]).find("#OzelYaziTahtasi").append(MsjT);
ozelscrl(P.kull);  
try{
if(!mydata.tablar["private"+P.kull].hasClass("tabAktif"))
{
mydata.tablar["private"+P.kull].addClass("tabYeniVeri");
if(mydata.lobidata.ses=="0")
{
document.getElementById("sesMesaj").play();
}
}
}
catch(e){}
}
if(akmt=="USAVGUNCELLE")
{
for(i=0;i<bilgi.length;i++)
{
P = bilgi[i];
var bus = $(mydata.usersd[P.kull]);
var bst = mydata.users.filter(function(s){return s.kull==P.kull});
var avatar = P.avatar;
if(!avatar.includes('http'))
{
if(avatar.includes('upload/'))avatar = avatar.replace(".png","_t.png");	
avatar = baseUrl + avatar;
}
if(bst.length>0)
{
$(mydata.usersd[P.kull]).find("#SalonNickListeImg").attr("style","background-image:url("+avatar+");background-size: 100% 100%;background-repeat: no-repeat;");
$(mydata.pencere["private"+P.kull]).find("#OzelAvatarImg").attr("src",P.avatar);
for (di in mydata.masadata) {
$(mydata.masadata[di].userdiv[P.kull]).find("#SalonNickListeImg").attr("style","background-image:url("+avatar+");background-size: 100% 100%;background-repeat: no-repeat;");
}
$("#PencereAna").find("div#MasaOkeyUst").find("div#MasaNickDiv:contains("+nduzelt(P.kull)+")").closest(".MasaNickOrtak").find("#MasaResimImg").attr("src",avatar);
for (di in mydata.masalard) {
if($(mydata.masalard[di]).find("#SalonMasaUstNickID").html()==nduzelt(P.kull))
{
$(mydata.masalard[di]).find("#SalonMasaUstNickImg").attr("src",avatar);	
}
if($(mydata.masalard[di]).find("#SalonMasaSagNickID").html()==nduzelt(P.kull))
{
$(mydata.masalard[di]).find("#SalonMasaSagNickImg").attr("src",avatar);	
}
if($(mydata.masalard[di]).find("#SalonMasaSolNickID").html()==nduzelt(P.kull))
{
$(mydata.masalard[di]).find("#SalonMasaSolNickImg").attr("src",avatar);	
}
if($(mydata.masalard[di]).find("#SalonMasaAltNickID").html()==nduzelt(P.kull))
{
$(mydata.masalard[di]).find("#SalonMasaAltNickImg").attr("src",avatar);	
}
}
bst[0].avtr = P.avatar;	
}
if(P.kull == mydata.kull)
{
mydata.lobidata.avtr = P.avatar;
$("#AnaAvatarImg").attr("src",avatar);
var html = '<div class="RenkAdminLogMesaj Yazilar OrtaFont" style="color:white;background-color:black;padding:10px;"><span style="color:white;background-color:black;">*** Avatar Resminiz onayland� ve g�ncellendi.</span></div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();
for (di in mydata.pencere) {
if(di.indexOf("private")>-1)
{
$(mydata.pencere[di]).find("#OzelYaziTahtasi").append(html);
ozelscrl(di);	
}
if(di.indexOf("masa")>-1)
{
$(mydata.pencere[di]).find("#MasaYaziTahtasi").append(html);
masascrl(di); 	
}
}
}
}
}
if(akmt=="HCARK")
{

bilgi.forEach(function(P)
{
try {
$("#hediyecark").find("#inner-wheel").empty();	
$("#hediyecark").find("#inner-wheel").append('<div class="sec"><span class="fa fa-bell-oj">'+P.d1+'</span></div>');
$("#hediyecark").find("#inner-wheel").append('<div class="sec"><span class="fa fa-bell-oj">'+P.d2+'</span></div>');
$("#hediyecark").find("#inner-wheel").append('<div class="sec"><span class="fa fa-bell-oj">'+P.d3+'</span></div>');
$("#hediyecark").find("#inner-wheel").append('<div class="sec"><span class="fa fa-bell-oj">'+P.d4+'</span></div>');
$("#hediyecark").find("#inner-wheel").append('<div class="sec"><span class="fa fa-bell-oj">'+P.d5+'</span></div>');
$("#hediyecark").find("#inner-wheel").append('<div class="sec"><span class="fa fa-bell-oj">'+P.d6+'</span></div>');
$("#hediyecark").addClass("show");
document.getElementById("puan_yeri").style.display = "none";
$("#puan_yeri, #hediyecark #DlgButonKapat").off("click");
var rotation = P.dgr,
spuan = P.p,
desk =0;
setTimeout(function(){
  $('#inner-wheel').css({'-webkit-transform' : 'rotate('+ rotation+'deg)',
                 '-moz-transform' : 'rotate('+ rotation+'deg)',
                 '-ms-transform' : 'rotate('+ rotation+'deg)',
                 'transform' : 'rotate('+ rotation+'deg)'});
},250);
var intervalC = setInterval(function (){
var t = $('#wheel .sec:first').offset().top;
if(desk == t)
{
clearInterval(intervalC);
document.getElementById("puan_yeri").innerHTML="<br><b>Tebrikler, "+ spuan+" Puan kazand�n�z.<br>Kazand���n�z Puan Hesab�n�za Y�klendi.<br><br><span  class='btn btn-danger px-1' >Tamam</span></b><br><br>" ;			
document.getElementById("puan_yeri").style.display = "block";
crkp(spuan);
$("#puan_yeri, #hediyecark #DlgButonKapat").on("click",function(){
document.getElementById("puan_yeri").style.display = "none";
$("#hediyecark").removeClass("show");
$('#inner-wheel').css({'-webkit-transform' : 'rotate(0deg)',
                 '-moz-transform' : 'rotate(0deg)',
                 '-ms-transform' : 'rotate(0deg)',
                 'transform' : 'rotate(0deg)'});

});
}
desk = t;
	
},1E3)
}
catch(e){}
});
return;	
}
if(akmt=="MESAJILETILEMEDI")
{
var P = bilgi[0];
var htmm =	'*** '+P.sebep;
var html = '<div class="RenkMasaMesajinizIletilemedi Yazilar OrtaFont">'+htmm+'</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();
return;
}
if(akmt=="SIFREGUNCELLENDI")
{
P = bilgi[0];
mydata.kmsj = "�ifreniz G�ncellendi";
mydata.session = false;
wss.close();
return;
}
if(akmt=="SIFREYOK")
{
P = bilgi[0];
$("#DialogFaceSifre").removeClass("Gizli");
$("#DialogFaceSifre").find("#DlgButonKapat, #DlgButonIptal").off("click");
$("#DialogFaceSifre").find("#DlgButonKapat, #DlgButonIptal").on("click",function(){$("#DialogFaceSifre").addClass("Gizli");});
$("#DialogFaceSifre").find("#DlgButonTamam").off("click");
$("#DialogFaceSifre").find("#DlgButonTamam").on("click",function(){
var gcins = "0";
gcins = $("#DialogFaceSifre").find("input[name=DlgFaceSifreCins]:checked").val();	
var gsifre = $("#DialogFaceSifre").find("#DlgFaceSifreYeniSifre").val();
var gsifreX = $("#DialogFaceSifre").find("#DlgFaceSifreYeniSifreTkrr").val();
if(gsifre=="")
{
dialoguyari("�ifre belirtmediniz","Hata",function(){$("#DialogFaceSifre").find("#DlgFaceSifreYeniSifre").focus()});	
return;
}	
if(gsifre != gsifreX)
{
dialoguyari("�ifreler ayn� de�il","Hata",function(){$("#DialogFaceSifre").find("#DlgFaceSifreYeniSifre").focus()});	
return;
}	
var gdata = { "proto": skomuter , "veri": [{"prm":"USER"},{"prm":"EKSIKBILGIKMT"},{"prm":gcins},{"prm":"0"},{"prm":gsifre},{"prm":"0"}]};
ws.send(jsy(gdata)); 
$("#DialogFaceSifre").addClass("Gizli");
});
return;
}
if(akmt=="ISMARLASORU")
{
P = bilgi[0];
var ism = window.AyarIsmarlaListe[P.ind][1];
var typ = "Salonde ";
if(P.tip == "4") typ= P.ext+" nickine �zelde ";
if(P.tip == "1") typ= "Lobide "+P.ext+" nicki i�in ";
dialogonay('<div id="Dlgicerik">'+typ+ism+' g�ndermek istedi�inize emin misiniz?<br>Bu �smarlaman�z, <b>'+P.spuan+'</b> olan toplam puan�n�zdan, <b>'+P.puan+'</b> puan eksiltecektir.</div>','Onay Sorusu',function()
{
ws.send(jsy({ "proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"ISMARLAONAY"},{"prm":P.tip},{"prm":P.ind},{"prm":P.ext}]}));	  	
}
);
return;
}
if(akmt=="ISMARLADI")
{
P = bilgi[0];
var ism = window.AyarIsmarlaListe[P.ind];
var typ = "herkese ";
if(P.tip == "0")
{
var html = '<div class="IsmarlaYazi"><img id="imgID" src="'+baseUrlA + ism[3]+'?ver='+Mtrv97+'" class="IconIsmarlaYazi"><div class="RenkIsmarlamaSatiri Yazilar OrtaFont"><span id="msgID" class="YazilarIsmarlaHnd yaziic">*** <span class="NickRenk'+P.nrnk+' YazilarNck yaziic">'+nduzelt(P.kull)+'</span> herkese '+ ism[1]+' '+ism[2]+'</span></div></div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();		
}
else if(P.tip == "1")
{
var html = '<div class="IsmarlaYazi"><img id="imgID" src="'+baseUrlA + ism[3]+'?ver='+Mtrv97+'" class="IconIsmarlaYazi"><div class="RenkIsmarlamaSatiri Yazilar OrtaFont"><span id="msgID" class="YazilarIsmarlaHnd yaziic">*** <span class="NickRenk'+P.nrnk+' YazilarNck yaziic">'+nduzelt(P.kull)+'</span> kullan�c�s� '+P.hedef+' kullan�c�s�na '+ ism[1]+' '+ism[2]+'</span></div></div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();		
}
else if(P.tip == "4")
{
if(P.biz=="0"){
var html = '<div class="IsmarlaYazi"><img id="imgID" src="'+baseUrlA + ism[3]+'?ver='+Mtrv97+'" class="IconIsmarlaYazi"><div class="RenkIsmarlamaSatiri Yazilar OrtaFont"><span id="msgID" class="YazilarIsmarlaHnd yaziic">*** <span class="NickRenk'+P.nrnk+' YazilarNck yaziic">'+nduzelt(P.kull)+'</span> kullan�c�s� size '+ ism[1]+' '+ism[2]+'</span></div></div>';
if($(mydata.pencere["private"+P.kull]).length<1)
{
ozelac(P.kull,0);
}	
$(mydata.pencere["private"+P.kull]).find("#OzelYaziTahtasi").append(html);
ozelscrl(P.kull);  
if(!mydata.tablar["private"+P.kull].hasClass("tabAktif"))
{
mydata.tablar["private"+P.kull].addClass("tabYeniVeri");
if(mydata.lobidata.ses=="0")
{
document.getElementById("sesMesaj").play();
}
}
}
else
{
var html = '<div class="IsmarlaYazi"><img id="imgID" src="'+baseUrlA + ism[3]+'?ver='+Mtrv97+'" class="IconIsmarlaYazi"><div class="RenkIsmarlamaSatiri Yazilar OrtaFont"><span id="msgID" class="YazilarIsmarlaHnd yaziic">*** <span class="NickRenk YazilarNck yaziic">'+P.hedef+'</span> kullan�c�s�na '+ ism[1]+' g�nderildi. </span></div></div>';	
$(mydata.pencere["private"+P.hedef]).find("#OzelYaziTahtasi").append(html);
ozelscrl(P.hedef);  
}
}
return;
}
if(akmt=="DURUMUM")
{
P = bilgi[0];
var rutext = '';
if (P.d==0)
{
rutext = "Durumunuz �evrimi�i";    
}
if (P.d==1)
{
rutext = "Durumunuz Me�gul";    
if(P.ds<window.AyarOnlineDurumMesgulMsjListe.length && P.ds!="")rutext+="<br>"+window.AyarOnlineDurumMesgulMsjListe[P.ds];
}
if (P.d==2)
{
rutext = "Durumunuz D��arda";
if(P.ds<window.AyarOnlineDurumUzaktaMsjListe.length && P.ds!="")rutext+="<br>"+window.AyarOnlineDurumUzaktaMsjListe[P.ds];
}
dialoguyari(rutext, "Bilgi",null); 
}
if(akmt=="DURUMGUNCELLE")
{
P = bilgi[0];
var bus = $(mydata.usersd[P.kull]);
bus.find("#SalonNickListeOnlDurum").attr("class","IconNLD");
var drmclass = "bi-check-circle-fill";
var drmrenk = "#88d64f";
if(P.d=="1")
{
bus.find("#SalonNickListeOnlDurum").addClass("LbDrmMsg");
drmclass= "bi-dash-circle-fill";
drmrenk = "#ff3200";
}
else if(P.d=="2")
{
bus.find("#SalonNickListeOnlDurum").addClass("LbDrmUzk");
drmclass= "bi-clock-fill";
drmrenk = "#f8cf00";
}
else {
//bus.find("#SalonNickListeOnlDurum").addClass("LbDrmOnl");	
}

$(mydata.tablar["private"+P.kull]).find(".drm").attr("class","drm bi "+drmclass+"");
$(mydata.tablar["private"+P.kull]).find(".drm").attr("style","color:"+drmrenk+"");
if(P.kull == mydata.kull)
{
$("#AnaAvatarDurumDiv").attr("class","AnaAvatarDurumDiv IconST");	
if(P.d=="0")$("#AnaAvatarDurumDiv").addClass("LbDrmOnl");
if(P.d=="1")$("#AnaAvatarDurumDiv").addClass("LbDrmMsg");
if(P.d=="2")$("#AnaAvatarDurumDiv").addClass("LbDrmUzk");
dialoguyari("Durumunuz Ba�ar� ile De�i�tirildi","Bilgi",null);	
}
if($(mydata.pencere["private"+P.kull]).length>0)
{
var MtP =$(mydata.pencere["private"+P.kull]);
MtP.find("#OzelAwayDiv").addClass("Gizli");
MtP.find("#OzelAwayDiv").html("");
MtP.removeClass("DurumCevrimici DurumCevrimdisi DurumMesgul DurumUzakta");
if(P.d=="0")
{
MtP.addClass("DurumCevrimici"); 
MtP.find("#OzelAvatarDurumDiv").css("background-image","url('" + baseUrlA + "res/oyun/drm_cevrimici.png?ver="+Mtrv97+"')");
}
if(P.d=="1")
{
MtP.addClass("DurumMesgul");  
MtP.find("#OzelAvatarDurumDiv").css("background-image","url('"+ baseUrlA + "res/oyun/drm_mesgul.png?ver="+Mtrv97+"')");
if(P.ds>0 && window.AyarOnlineDurumMesgulMsjListe.length>P.ds)
{
MtP.find("#OzelAwayDiv").removeClass("Gizli");
MtP.find("#OzelAwayDiv").html(window.AyarOnlineDurumMesgulMsjListe[P.ds]);
}
}
if(P.d==2)
{
MtP.addClass("DurumUzakta");    
MtP.find("#OzelAvatarDurumDiv").css("background-image","url('"+ baseUrlA + "res/oyun/drm_uzakta.png?ver="+Mtrv97+"')");
if(P.ds>0 && window.AyarOnlineDurumUzaktaMsjListe.length>P.ds)
{
MtP.find("#OzelAwayDiv").removeClass("Gizli");
MtP.find("#OzelAwayDiv").html(window.AyarOnlineDurumUzaktaMsjListe[P.ds]);
}   
}
}
return;
}
if(akmt=="OMESAJENGELKARSI")
{
P = bilgi[0];
var htm = '<div class="RenkOzelMesajEngelUyarisi Yazilar OrtaFont">*** '+nduzelt(P.kull2)+' kullan�c�s� sizi engellemi�. Mesaj �letilemedi.</div>';
$(mydata.pencere["private"+P.kull2]).find("#OzelYaziTahtasi").append(htm);
ozelscrl(P.kull2);
}
if(akmt=="OMESAJENGELSIZ")
{
P = bilgi[0];
var htm = '<div class="RenkOzelMesajEngelUyarisi Yazilar OrtaFont">*** '+nduzelt(P.kull2)+' kullan�c�s�n� engellemi�siniz. Mesaj �letilemedi.</div>';
$(mydata.pencere["private"+P.kull2]).find("#OzelYaziTahtasi").append(htm);
ozelscrl(P.kull2);
}
if(akmt=="OMESAJOKAPALIKARSI")
{
P = bilgi[0];
var htm = '<div class="RenkOzelMesajEngelUyarisi Yazilar OrtaFont">*** '+nduzelt(P.kull2)+' kullan�c�s�n�n mesajlar� kapal� durumda. Mesaj �letilemedi.</div>';
$(mydata.pencere["private"+P.kull2]).find("#OzelYaziTahtasi").append(htm);
ozelscrl(P.kull2);
}
if(akmt=="OMESAJOKAPALIKARSIA")
{
P = bilgi[0];
var htm = '<div class="RenkOzelMesajEngelUyarisi Yazilar OrtaFont">*** '+nduzelt(P.kull2)+' kullan�c�s�n�n mesajlar� sadece arkada�lara a��k durumda. Mesaj �letilemedi.</div>';
$(mydata.pencere["private"+P.kull2]).find("#OzelYaziTahtasi").append(htm);
ozelscrl(P.kull2);
}
if(akmt=="OMESAJOKAPALISIZ")
{
P = bilgi[0];
var htm = '<div class="RenkOzelMesajEngelUyarisi Yazilar OrtaFont">*** �zel mesajlar�n�z kapal� durumda. Mesaj �letilemedi.</div>';
$(mydata.pencere["private"+P.kull2]).find("#OzelYaziTahtasi").append(htm);
ozelscrl(P.kull2);
}
if(akmt=="OMESAJOKAPALISIZA")
{
P = bilgi[0];
var htm = '<div class="RenkOzelMesajEngelUyarisi Yazilar OrtaFont">*** �zel mesajlar�n�z sadece arkada�lara a��k durumda. Mesaj �letilemedi.</div>';
$(mydata.pencere["private"+P.kull2]).find("#OzelYaziTahtasi").append(htm);
ozelscrl(P.kull2);
}
if(akmt=="ENGELLST")
{
mydata.engelist = bilgi;
for(i=0;i<bilgi.length;i++)
{
try{	
mdiv = $(mydata.pencere["private"+bilgi[i].kim]);
mdiv.find("#OzelEngelButon").attr("class","btn btn-success butonText").attr("tooltip","Engel Kald�r");	
}
catch(e){}
}
return;
}
if(akmt=="FRENDLST")
{
mydata.frendlist = bilgi;
$("#PencereAna #SalonSagAna #SalonNickler > .mfrend").removeClass("mfrend");	
$("div#OzelArkadasEkleButon").removeClass("Gizli");
$("div#OzelArkadasCikarButon").addClass("Gizli");
for(i=0;i<bilgi.length;i++)
{
try{
$(mydata.usersd[bilgi[i].kim]).addClass("mfrend");	
$(mydata.pencere["private"+bilgi[i].kim]).find("#OzelArkadasEkleButon").addClass("Gizli");
$(mydata.pencere["private"+bilgi[i].kim]).find("#OzelArkadasCikarButon").removeClass("Gizli");
}
catch(e){}
}
var frendT = $("#PencereAna #SalonSagAna #SalonNickler > .mfrend").length;
$("#Mtr9874").html(frendT);
return;
}
if(akmt=="SIFREGUNCELLENDI")
{
mydata.kmsj = "�ifreniz G�ncellendi";
ws.close();
return;
}
if(akmt=="ENGELSILINDI")
{
dialoguyari(bilgi[0].kim+", engel listenizden kald�r�ld�. Art�k konu�abileceksiniz.","Bilgi",null);
mdiv = $(mydata.pencere["private"+bilgi[0].kim]);
mdiv.find("#OzelEngelButon").attr("class","btn btn-danger butonText").attr("tooltip","Engelle");
return;
}
if(akmt=="PROFILGUNCELLENDI")
{
mydata.kmsj = "Profil Bilgileriniz G�ncellendi";
ws.close();
return;
}
if(akmt=="MESAJ")
{
dialoguyari(bilgi[0].msj,"Bilgi",null);
return;
}
if(akmt=="AYARKAYDEDILDI")
{
for(i=0;i<bilgi.length;i++)
{
P = bilgi[i];
mydata.lobidata.ses = P.ses;
mydata.lobidata.ozel = P.ozel;
mydata.lobidata.dvt = P.dvt;
mydata.lobidata.cfttk = P.cfttk;
mydata.lobidata.yazibyk = P.yazibyk;
mydata.lobidata.rdycal = P.rdycal;
mydata.lobidata.lgif = P.lgif;
dizayn();
var html = '<div class="RenkAyarlarDegisim Yazilar OrtaFont">*** Ayarlar�n�z kaydedildi.</div>	';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();	
}
return;
}
if(akmt=="RENKAYARD")
{
setTimeout(function(){	
for(i=0;i<bilgi.length;i++)
{
P = bilgi[i];
if (P.nrnk=="" || P.nrnk=="0")
{
var buser = mydata.users.find(function(s){return s.kull==P.kull});
if(buser){gelen = buser;} else {return;}
if(strInt(gelen.yetki)>0)
{
var pd = mydata.adminduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(gelen.yetki)});
if(pd)PNy = pd.grn;
}
else if(strInt(gelen.prem)>0)
{
var pd = mydata.premduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(gelen.prem)});
if(pd)PNy =pd.grn;
}
}
else
{
PNy = "NickRenk"+P.nrnk;	
}	
$(mydata.usersd[P.kull]).find("#SalonNickListeNickStr").attr("class","SalonNickListeNickStr");
$(mydata.usersd[P.kull]).find("#SalonNickListeNickStr").addClass(PNy);
mydata.masadata.forEach((item , index) => {
if("undefined" !== typeof mydata.masadata[index].userdiv[P.kull])
{
$(mydata.masadata[index].userdiv[P.kull]).find("#SalonNickListeNickStr").attr("class","SalonNickListeNickStr");
$(mydata.masadata[index].userdiv[P.kull]).find("#SalonNickListeNickStr").addClass(PNy);
}
});
}
if(P.kull == mydata.kull)
{
mydata.lobidata.nrnk = P.nrnk;
mydata.lobidata.yrnk = P.yrnk;
var html = '<div class="RenkAyarlarDegisim Yazilar OrtaFont">*** Renk Ayarlar�n�z g�ncellendi.</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();		
}
},0);
return;
}
if(akmt=="HATA")
{
for(i=0;i<bilgi.length;i++)
{
dialoguyari(bilgi[i].hata,"Hata",null);	
}
return;
}
if(akmt=="NICKPUANGUNCELLE")
{
for(i=0;i<bilgi.length;i++)
{
$(mydata.usersd[bilgi[i].kull]).find("#SalonNickListePuanStr").html(bilgi[i].puan);
if($(mydata.pencere["private" + bilgi[i].kull]).length>0)
{
$(mydata.pencere["private" + bilgi[i].kull]).find("#OzelPuanStr").html(bilgi[i].puan);	
}
mydata.masadata.forEach((item , index) => {
if("undefined" !== typeof mydata.masadata[index].userdiv[bilgi[i].kull])
{
$(mydata.masadata[index].userdiv[bilgi[i].kull]).find("#SalonNickListePuanStr").html(bilgi[i].puan);	
}	
});
}
return;
}
if(akmt=="SIFREYANLIS")
{
for(i=0;i<bilgi.length;i++)
{
mydata.session = false;
}
return;
}
if(akmt=="PROFILVERI")
{
for(i=0;i<bilgi.length;i++)
{
P = bilgi[i];	
mdiv = mydata.pencere["private"+ P.kull];
mdiv.removeClass("Erkek");
mdiv.removeClass("Bayan");
if (P.cins=="1")mdiv.addClass("Erkek");
if (P.cins=="2")mdiv.addClass("Bayan");
if (P.ad == "0") P.ad = "";
if (P.soyad == "0") P.soyad = "";
if((mydata.lobidata.yetkib2 & 4) === 0 || P.ip=="" || P.ip=="0")
{
mdiv.find("#OzelIpAdresDiv").addClass("Gizli");
mdiv.find("#OzelIpAdresStr").addClass("Gizli");	
}
else
{
mdiv.find("#OzelIpAdresStr").html(P.ip);		
}
if(P.avtr=="0" || P.avtr=="")
{
if(P.cins=="1"){P.avtr=mydata.lobidata.defavtrerk;}
else if(P.cins=="2"){P.avtr=mydata.lobidata.defavtrbyn;}	
else {P.avtr=mydata.lobidata.defavtr;}	
}
mdiv.find("#OzelAvatarImg").attr("src",P.avtr);
mdiv.find("#OzelIsimStr").html(P.ad+"&nbsp;"+P.soyad);	
mdiv.find("#OzelPuanStr").html(P.puan);
if(P.cins=="1"){P.cins = "Erkek"}else{P.cins = "Bayan"}
mdiv.find("#OzelUyeTarihStr").html(P.uyetar);
mdiv.find("#OzelCinsStr").html(P.cins);
if(!isNaN(P.ulke))
{
var ulke = window.AyarUlkeListe[P.ulke];
mdiv.find("#OzelUlkeStr").html(ulke);
}
mdiv.find("#OzelOyunOyStr").html(P.oyoyun);
mdiv.find("#OzelOyunKazanStr").html(P.kazoyun);
mdiv.find("#OzelOyunKaybetStr").html(P.kaboyun);
mdiv.find("#OzelOyunYarimStr").html(P.yboyun);
var topoyun = (strInt(P.kazoyun)+strInt(P.kaboyun));
var oyuzde = parseInt((100/topoyun)*(strInt(P.kazoyun)));
if(isNaN(oyuzde)) {oyuzde="0";}
mdiv.find("#OzelOyunYuzdeStr").html("%"+oyuzde);
mdiv.find("#OzelYasDiv").addClass("Gizli");
mdiv.find("#OzelYasStr").addClass("Gizli");
mdiv.find("#OzelSehirDiv").addClass("Gizli");
mdiv.find("#OzelSehirStr").addClass("Gizli");	
mdiv.find("#OzelAwayDiv").addClass("Gizli");
mdiv.find("#OzelAwayDiv").html("");
mdiv.removeClass("DurumCevrimici DurumCevrimdisi DurumMesgul DurumUzakta");
if(P.d==0)
{
mdiv.addClass("DurumCevrimici"); 
mdiv.find("#OzelAvatarDurumDiv").css("background-image","url('" + baseUrlA + "res/oyun/drm_cevrimici.png?ver="+Mtrv97+"')");
}
if(P.d==1)
{
mdiv.addClass("DurumMesgul");  
mdiv.find("#OzelAvatarDurumDiv").css("background-image","url('" + baseUrlA + "res/oyun/drm_mesgul.png?ver="+Mtrv97+"')");
if(P.ds>0 && window.AyarOnlineDurumMesgulMsjListe.length>P.ds)
{
mdiv.find("#OzelAwayDiv").removeClass("Gizli");
mdiv.find("#OzelAwayDiv").html(window.AyarOnlineDurumMesgulMsjListe[P.ds]);
}
}
else if(P.d==2)
{
mdiv.addClass("DurumUzakta");    
mdiv.find("#OzelAvatarDurumDiv").css("background-image","url('" + baseUrlA + "res/oyun/drm_uzakta.png?ver="+Mtrv97+"')");
if(P.ds>0 && window.AyarOnlineDurumUzaktaMsjListe.length>P.ds)
{
mdiv.find("#OzelAwayDiv").removeClass("Gizli");
mdiv.find("#OzelAwayDiv").html(window.AyarOnlineDurumUzaktaMsjListe[P.ds]);
}  
}
if(mydata.frendlist.some(s => s.kim == P.kull))
{
mdiv.find("#OzelArkadasCikarButon").removeClass("Gizli");
mdiv.find("#OzelArkadasEkleButon").addClass("Gizli");
}
if(mydata.engelist.some(s => s.kim == P.kull))
{
mdiv.find("#OzelEngelButon").removeClass("btn-danger");
mdiv.find("#OzelEngelButon").addClass("btn-success");
mdiv.find("#OzelEngelButon").attr("tooltip","Engel Kald�r");
}
var Pu = mydata.users.find(s => s.kull==P.kull);
ytk = "";
if(Pu)
{
if(strInt(Pu.prem)>0) 	
{
var pd = mydata.premduzeyleri.find(s => strInt(s.duzey) ==  strInt(Pu.prem));
if(pd)ytk = pd.str;
}
if(strInt(Pu.yetki)>0 )
{
var pd = mydata.adminduzeyleri.find(s => strInt(s.duzey) ==  strInt(Pu.yetki));
if(pd)ytk = pd.str;
}
}
if(ytk=="")
{
mdiv.find("#OzelYetkiDiv").addClass("Gizli");
mdiv.find("#OzelYetkiStr").addClass("Gizli");	
}
else
{
mdiv.find("#OzelYetkiStr").html(ytk);		
}
}
}
if(akmt === "SESTOKEN") {
    if (bilgi && bilgi[0] && typeof bilgi[0].token === "string") mydata.sesToken = bilgi[0].token;
    return;
}
if(akmt === "SES_HATA") {
    dialoguyari((bilgi && bilgi[0] && bilgi[0].hata) || "Sesli mesaj g�nderilemedi.", "Hata", null);
    return;
}
if(akmt === "OSES") {
    var gelenSes = bilgi[0];
    setTimeout(function() {
        var sohbetNiki = gelenSes.kull === mydata.kull ? gelenSes.kull2 : gelenSes.kull;
        if (!mydata.pencere["private"+sohbetNiki]) ozelac(sohbetNiki, 0);
        ozelyaz(gelenSes);
    }, 0);
    return;
}
if(akmt=="OMESAJ")
{
setTimeout(function(){	
var P = bilgi[0];
if($(mydata.pencere["private"+P.kull]).length<1)
{
ozelac(P.kull,0);
}	
ozelyaz(P); 
},0);  
return
}
if(akmt=="BANLIODA")
{
var P = bilgi[0];
if('function' === typeof window.parent.DialogGoster && window.parent.OyunPasif)
{
window.parent.DialogGoster("error", "Odadan Yasakl�s�n�z : "+P.sbp+"<br>��k�� yapmak i�in Tamam butonuna t�klay�n", function(){top.location.href = "/?Sayfa=Cikis"})
return;	
}
dialoguyari("Odadan Yasakl�s�n�z : "+P.sbp,"Uyari",function(){location.href = location.pathname});
return;	
}	
if(akmt=="BAGKABUL")
{
$("#PencereOdaListesi").removeClass("show");
$("#PencereAna").removeClass("Gizli");	
$("#gecismodal").removeClass("show");
mydata.kartlars=[];
mydata.lobidata = [];
mydata.lobidata = bilgi[0];
nickTalepYetkiTemizle();
$("#planlietkinlik,#etkinlikkurallari").toggle(modulAcik('ETK'));
if (!modulAcik('SES')) {
    $(".mtr-voice-cancel").trigger('click');
    $(".mtr-voice-panel,.mtr-voice-mic").remove();
    mydata.sesToken = null;
}
masaAcSekmeleriniAyarla();
sesButonuEkle($(mydata.pencere["lobi0"]), 'lobi', 'lobi');
if("undefined"  === typeof mydata.lobidata.lgif)mydata.lobidata.lgif=1;
mydata.bagli = true;
if (modulAcik('SES')) ws.send(jsy({proto:skomuter,veri:[{prm:"USER"},{prm:"SESTOKEN"}]}));
mydata.clk = 0;
pstr = " Say�";
if(cversiyon=="95")
{
mydata.clk = 1;
location.href="SkyURdyDrm?B=1";    
}
if(cversiyon=="96" && mydata.bagli==true)
{
mydata.clk = 1;
try{
mtrapservice.appdrm(1);	
}
catch(e){}	
}
var topc = smilekont(mydata.lobidata.tpc);
if(mydata.lobidata.avtr == "" || mydata.lobidata.avtr == "0")
{
mydata.lobidata.avtr = mydata.lobidata.defavtr;
if(mydata.lobidata.cins == "1")	mydata.lobidata.avtr = baseUrlA + mydata.lobidata.defavtrerk;	
if(mydata.lobidata.cins == "2")	mydata.lobidata.avtr = baseUrlA + mydata.lobidata.defavtrbyn;	
}
else {
var avatar =mydata.lobidata.avtr; 	
if(avatar.indexOf('http')<0)avatar = baseUrl + avatar;
}
$(mydata.pencere["lobi0"]).find("#SalonOdaTopic").html(topc);
$("#AnaAvatarImg").attr("src",avatar);
$("#AnaAvatarDurumDiv").attr("class","AnaAvatarDurumDiv IconST LbDrmOnl");
$("#AnaHosGldDiv").html("Ho� Geldiniz");
$("#AnaNickDiv").html(nduzelt(mydata.kull));
$("#AnaUstPanelExt").removeClass("Gizli");
Radyo_SonURL = mydata.lobidata.rdyurl;
$(document).trigger("EvtIlkGiris", [mydata.odaport,encodeURI(mydata.kull),mydata.hash]);
$(document).trigger("EvtRadyoGuncelle", [Radyo_SonURL,100,8]);
if(mydata.lobidata.rdycal=="1")
{
window.RadyoCal();	
}
var nsy = 0;
$("#DlgInpNickRenk").html("<option value='0' class='NickRenk0'>Nick Rengi Yok</option>");
$("#DlgInpYaziRenk").html("<option value='0' class='YaziRenk0'>Yazi Rengi Yok</option>");
if(strInt(mydata.lobidata.yetkis)> 1)nsy = 500;
if(strInt(mydata.lobidata.prem)>0 || strInt(mydata.lobidata.yetkis)==1)nsy = 100;
$("#PremAyarRenk").removeClass("Gizli");
if(mydata.lobidata.odalogo !="0")
{
try{	
$(mydata.pencere["lobi0"]).find("#SalonOdaLogosu").removeClass("Gizli");
$(mydata.pencere["lobi0"]).find("#SalonOdaLogosu").attr("src",window.AyarOdaLogoListe[strInt(mydata.lobidata.odalogo)-1][1]);
}
catch(e){}
}
dizayn();
for(ky=1;ky<201;ky++)
{
nky = ky+nsy;	
$("#DlgInpNickRenk").append("<option value='"+ky+"' class='NickRenk"+nky+"'>NickRenk"+ky+"</option>");	
$("#DlgInpYaziRenk").append("<option value='"+ky+"' class='YaziRenk"+nky+"'>YaziRenk"+ky+"</option>");	
}
$(document).trigger("Baglandi");
var since = 0;
var ctx = null;
var oscillator = null;

function stopAudio() {
    if (oscillator) {
        try { oscillator.stop(); } catch(e){}
        oscillator.disconnect();
        oscillator = null;
    }
    if (ctx) {
        try { ctx.close(); } catch(e){}
        ctx = null;
    }
    since = 0;
}

raply = function() {
    try {	
        if (since == 1 || since == 2) return;
        since = 2;

        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
        
        oscillator = ctx.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(19000, ctx.currentTime); 

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0.009, ctx.currentTime);

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        ctx.resume().then(() => {
            oscillator.start();
            since = 1;
        }).catch(() => {
            since = 0;
        });

setTimeout(function(){ 
            if ((!ctx || ctx.state !== 'running')) { 
                since = 0; 
                raply(); 
            } 
       }, 3000);
    	}
    catch(e){ 
        since = 0; 
    }
}

if (typeof mydata !== "undefined" && mydata.isM) {
    raply();
    }
var tpn = new Date().getTime();	
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"OTOPING"},{"prm":tpn}]}));
return;    
}
if(akmt=="MASAKATSAYI")
{
mydata.lobidata.mkatsayi = 	bilgi[0].katsayi;
var html = '';
if(mydata.lobidata.otip == "BTK")
{
html+= '<div class="RenkAyarlarDegisim Yazilar OrtaFont">*** Batak i�in El->Puan katsay�s� : '+bilgi[0].katsayi+'</div>'; 	
}
else
{
html = '<div class="RenkAyarlarDegisim Yazilar OrtaFont">*** Masa puanlar� katsay�s� : '+bilgi[0].katsayi+'</div>'; 	
}
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();
  
return;
}
if(akmt=="PREMDUZEYLERI")
{
mydata.premduzeyleri = [];	
mydata.premduzeyleri = bilgi;    
return;
}
if(akmt=="YETKIDUZEYLERI")
{
mydata.adminduzeyleri = [];
mydata.adminduzeyleri = bilgi;    
return;
}
if(akmt=="GIRIS1")
{
mydata.users = [];
mydata.usersd = [];	
$('#PencereAna #SalonSagAna #SalonNickler').html("");
var fragm = document.createDocumentFragment();
mydata.users = usort(bilgi);
if(strInt(mydata.lobidata.isdj) == 1){$("#IstekPanel").removeClass("Gizli")}
mydata.users.forEach(function(item)
{
var mdv = userekle(item); 
mydata.usersd[item.kull]=mdv;
fragm.appendChild(mdv);
});
document.querySelector("#PencereAna #SalonSagAna #SalonNickler").appendChild(fragm);
var online = mydata.users.length;
$('#AnaToplamDiv').html(online);
var frendT = $("#PencereAna #SalonSagAna #SalonNickler > .mfrend").length;
$("#Mtr9874").html(frendT);
$(mydata.pencere["lobi0"]).find('#SalonNickContainer #Yukleniyor').addClass("Gizli");
if(strInt(mydata.lobidata.yetkis) > 0 &&  (strInt(mydata.lobidata.yetkib) > 0  || strInt(mydata.lobidata.yetkib2) > 0))
{
setTimeout(function(){adminac(mydata.lobidata.yetkib,mydata.lobidata.yetkib2);},0); 
setTimeout(function(){logsac(mydata.lobidata.yetkib,mydata.lobidata.yetkib2);},0);   
}
//aoda
if(strInt(mydata.lobidata.yetkis) > 2)
{
aoda("1","AO");
}
if(strInt(mydata.lobidata.isdj) == 1)
{
aoda("2","YO");
}
return;
}
if(akmt == "GIRIS") {
    bilgi.forEach(function(item) {
        if (mydata.usersd[item.kull]) {
            $(mydata.usersd[item.kull]).remove();
            delete mydata.usersd[item.kull];
        }
        mydata.users = mydata.users.filter(function(s) { return s.kull !== item.kull; });

        mydata.users.push(item);
        mydata.users = usort(mydata.users);

        var eqX = mydata.users.findIndex(function(s) { return s.kull === item.kull; });
        var mdv = userekle(item);
        mydata.usersd[item.kull] = mdv;

        var listeKonteyner = document.querySelector("#PencereAna #SalonSagAna #SalonNickler");
        if (listeKonteyner) {
            var mevcutElemanlar = listeKonteyner.querySelectorAll(".SalonNickListeTekil");
            if (eqX <= 0 || mevcutElemanlar.length === 0) {
                listeKonteyner.prepend(mdv);
            } else if (eqX >= mevcutElemanlar.length) {
                listeKonteyner.appendChild(mdv);
            } else {
                listeKonteyner.insertBefore(mdv, mevcutElemanlar[eqX]);
            }
        }

        var frendT = $("#PencereAna #SalonSagAna #SalonNickler > .mfrend").length;
        $("#Mtr9874").html(frendT);

        if ((mydata.lobidata.gircikgos == 1 || mydata.lobidata.yetkis > 1) && item.ib != "1") {
            var ytk = '';
            if (strInt(item.prem) > 0) {
                var pd = mydata.premduzeyleri.find(function(s) { return strInt(s.duzey) == strInt(item.prem); });
                if (pd) ytk = " (" + pd.str + ")";
            }
            if (strInt(item.yetki) > 0) {
                var pd = mydata.adminduzeyleri.find(function(s) { return strInt(s.duzey) == strInt(item.yetki); });
                if (pd) ytk = " (" + pd.str + ")";
            }
            var girisBilgisi = String(item.tip) === "5" ? " uygulamadan giri� yapt�." : " giri� yapt�.";
            var html = $('<div class="RenkKullGiris Yazilar OrtaFont"><span class="YazilarNckGirisi yaziic">*** <span class="nickg" id="nickID">' + nduzelt(item.kull) + "</span>" + ytk + girisBilgisi + '</span></div>');
            html.on("click", function() { usclick(item.kull); });
            $(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
            lobiscrl();

            if (mydata.frendlist.some(function(s) { return s.kim == item.kull; })) {
                var fhtml = $('<div class="RenkGenelMesaj Yazilar OrtaFont"><span class="YazilarNckGirisi yaziic">*** <span class="nickg" id="nickID">' + nduzelt(item.kull) + '</span> Arkada��n�z Online.</span></div>');
                fhtml.on("click", function() { usclick(item.kull); });
                $(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(fhtml);
                lobiscrl();
                if (mydata.lobidata.ses == "0") document.getElementById("sesArkadasOnline").play();
				for (di in mydata.pencere) {
if(di.indexOf("private")>-1)
{
$(mydata.pencere[di]).find("#OzelYaziTahtasi").append(fhtml);
ozelscrl(di);	
}
if(di.indexOf("masa")>-1)
{
$(mydata.pencere[di]).find("#MasaYaziTahtasi").append(fhtml);
masascrl(di); 	
}
}
				
				
            }
        }

$(mydata.tablar["private"+item.kull]).find(".drm").attr("class","drm bi bi-check-circle-fill");
$(mydata.tablar["private"+item.kull]).find(".drm").attr("style","color:#88d64f");
var MtP =$(mydata.pencere["private"+item.kull]);
MtP.find("#OzelAwayDiv").addClass("Gizli");
MtP.find("#OzelAwayDiv").html("");
MtP.removeClass("DurumCevrimici DurumCevrimdisi DurumMesgul DurumUzakta");
MtP.addClass("DurumCevrimici"); 
MtP.find("#OzelAvatarDurumDiv").css("background-image","url('" + baseUrlA + "res/oyun/drm_cevrimici.png?ver="+Mtrv97+"')");
});

    $('#AnaToplamDiv').text(mydata.users.length);
    return;
}
if(akmt == "CIKIS") {
    bilgi.forEach(function(item) {
        mydata.users = mydata.users.filter(function(s){ return s.kull !== item.kull; });
        if(mydata.usersd[item.kull]) {
            $(mydata.usersd[item.kull]).remove();
            delete mydata.usersd[item.kull];
        }
        if(mydata.lobidata.gircikgos == 1 || mydata.lobidata.yetkis > 1) {
            var html = '<div class="RenkKullCikis Yazilar OrtaFont">*** ' + nduzelt(item.kull) + ' ��k�� yapt� (' + item.msj + ').</div>';
            $(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
        }
        $(mydata.tablar["private" + item.kull]).find(".drm").attr("class","drm bi-x-circle-fill");
$(mydata.tablar["private" + item.kull]).find(".drm").attr("style","color:#b8b8b5");
var MtP =$(mydata.pencere["private" + item.kull]);
MtP.find("#OzelAwayDiv").addClass("Gizli");
MtP.find("#OzelAwayDiv").html("");
MtP.removeClass("DurumCevrimici DurumCevrimdisi DurumMesgul DurumUzakta");
MtP.addClass("DurumCevrimdisi"); 
MtP.find("#OzelAvatarDurumDiv").css("background-image","url('" + baseUrlA + "res/oyun/drm_offline.png?ver=" + Mtrv97 + "')");
    });
    $('#AnaToplamDiv').text(mydata.users.length);
    lobiscrl();
	var frendT = $("#PencereAna #SalonSagAna #SalonNickler > .mfrend").length;
    $("#Mtr9874").html(frendT);
	 return;
}
if(akmt=="NICKMASAGUNCELLE")
{
var P = bilgi[0];
try{
$(mydata.usersd[P.kull]).find("#SalonNickListeMasaStr").html(P.no);
mydata.users.find(s => s.kull == P.kull).masa=P.no;   
}
catch(e){}
return    
}
if(akmt=="KILL")
{
var P = bilgi[0]
mydata.kmsj = P.msj;
ws.close();
return;    
}
if(akmt=="MESAJILETILEMEDIOZEL")
{
var P = bilgi[0];
var html ='<div class="RenkMasaOyunOynuyorsunuz Yazilar OrtaFont" style="background-color:red;color:white;">*** '+P.sebep+'</div>';
$(mydata.pencere["private"+P.kull2]).find("#OzelYaziTahtasi").append(html);
ozelscrl(P.kull2);
}
if(akmt=="HATAOZEL")
{
var P = bilgi[0];
var html ='<div class="RenkMasaOyunOynuyorsunuz Yazilar OrtaFont" style="background-color:red;color:white;">*** '+P.msj+'</div>';
$(mydata.pencere["private"+P.kull]).find("#OzelYaziTahtasi").append(html);
ozelscrl(P.kull);
}
if(akmt == "LMESAJ") {
    var P = bilgi[0];
    if(window.AyarEngelLobiAktif && mydata.engelist.some(s => s.kim == P.kull) && mydata.lobidata.yetkis < 2 && P.yetki < 2) {
        return;
    }
    var mesaj = P.sesId ? sesMesajHTML(P) : smilekont(P.msj);
    if(P.nrnk != "" && P.nrnk != "0") {
        P.yrnk = "YaziRenk" + P.yrnk;
        P.nrnk = "NickRenk" + P.nrnk;
    } else {
        if(strInt(P.yetki) > 0) {
            var pd = mydata.adminduzeyleri.find(s => strInt(s.duzey) == strInt(P.yetki));
            if(pd) P.nrnk = pd.grn;
        } else if(strInt(P.prem) > 0) {
            var pd = mydata.premduzeyleri.find(s => strInt(s.duzey) == strInt(P.prem));
            if(pd) P.nrnk = pd.grn;
        }
    }
    if(!P.yrnk || P.yrnk == "0") {
        if(strInt(P.prem) > 0) {
            var pd = mydata.premduzeyleri.find(s => strInt(s.duzey) == strInt(P.prem));
            if(pd) P.yrnk = pd.grn;
        } else if(strInt(P.yetki) > 0) {
            var pd = mydata.adminduzeyleri.find(s => strInt(s.duzey) == strInt(P.yetki));
            if(pd) P.yrnk = pd.grn;
        }
    }
    var html = '<div class="RenkNickMesajSatiriOzel Yazilar OrtaFont">';
    if(window.AyarLobiMesajSaatGoster) {
        var newdate = new Date();
        var saat = String(newdate.getHours()).padStart(2, '0');
        var dakika = String(newdate.getMinutes()).padStart(2, '0');
        html += '<span class="yaziic FontK">[' + saat + ':' + dakika + '] </span>';
    }
    html += '<span class="yaziic">&lt;</span><span id="nickID" class="' + P.nrnk + ' YazilarNck yaziic">' + nduzelt(P.kull) + '</span>';
    html += '<span class="yaziic">&gt;</span><span id="yaziID" class="' + P.yrnk + ' YazilarNck yaziic">&nbsp;' + mesaj + '</span></div>';
    
    $(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
    
    try {
        var msgLower = String(P.msj || '').toLowerCase();
        var myNickTarget = "@" + mydata.kull.toLowerCase();
        if (msgLower.includes(myNickTarget) || (strInt(P.yetki) > 1 && msgLower.includes("@herkes"))) {
            var bld = "*** <span class='bildirimNick'>" + nduzelt(P.kull) + "</span> lobide sizden bahsetti : <span class='bildirimMsg'>" + mesaj + "</span>";
            $(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append("<div class='RenkNickMesajBildirimSatiri Yazilar OrtaFont FontYaziO'><span>" + bld + "</span></div>");
            for (di in mydata.pencere) {
if(di.indexOf("private")>-1)
{
$(mydata.pencere[di]).find("#OzelYaziTahtasi").append("<div class='RenkNickMesajBildirimSatiri Yazilar OrtaFont FontYaziO'><span>"+ bld+" </span></div>");
ozelscrl(di);	
}
if(di.indexOf("masa")>-1)
{
$(mydata.pencere[di]).find("#MasaYaziTahtasi").append("<div class='RenkNickMesajBildirimSatiri Yazilar OrtaFont FontYaziO'><span>"+ bld+" </span></div>");
masascrl(di); 	
}


}
            var d = new Date();
            var zaman = String(d.getHours()).padStart(2, '0') + ":" + String(d.getMinutes()).padStart(2, '0');
            var bld1 = '<div class="SalonBildirimSatiri BildirimSatiriOrtak OrtaFont" msj="' + mesaj.replace(/"/g, "'") + '" time="' + zaman + '" kull="' + nduzelt(P.kull) + '">[' + zaman + '] ' + nduzelt(P.kull) + ' lobide sizden bahsetti.</div>';
            $("#AnaUstBildirimDlgAlt").find("#AnaUstBildirimDlgBos").addClass("Gizli");
            $("#AnaUstBildirimDlgAlt").find("#AnaUstBildirimDlgDivDis").removeClass("Gizli");
            $("#AnaUstBildirimDlgAlt").find("#AnaUstBildirimDlgIcerik").append(bld1);
            if ($("#AnaUstBildirimDlgAlt").hasClass("Gizli")) $("#AnaButonBildirimler").find("#AnaButonBildirimlerYV").show();
            if (mydata.lobidata.ses == "0") document.getElementById("sesBildirim").play();
        }
    } catch(e) {console.log(e)}
     lobiscrl();
    if(!mydata.tablar["lobi0"].hasClass("tabAktif")) mydata.tablar["lobi0"].addClass("tabSiradanVeri");
    return;
}
if(akmt=="LGIF")
{
var P = bilgi[0];
if(strInt(mydata.lobidata.lgif) === 0 && (mydata.lobidata.yetkib & 33554432) === 0)return; 
if(window.AyarEngelLobiAktif && mydata.engelist.filter(function(s){return s.kim == P.kull}).length>0 && mydata.lobidata.yetkis<2 && P.yetki<2)
{
return false;
}
if(P.nrnk !="" && P.nrnk !="0")
{
P.nrnk = "NickRenk"+P.nrnk    
}
else
{
if(strInt(P.yetki)>0)
{
var pd = mydata.adminduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.yetki)});
if(pd)P.nrnk  = pd.grn;
}
if(strInt(P.prem)>0)
{
var pd = mydata.premduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.prem)});
if(pd)P.nrnk  = pd.grn;
}
}
var mesaj = '<img src="' + baseUrlA + 'resupload/'+P.msj+'?ver=gif" class="upimage" id="upimage" />';
var html = '<div class="RenkNickMesajSatiriOzel Yazilar OrtaFont"><span class="yaziic">&lt;</span>';
html+= '<span id="nickID" class="'+P.nrnk+' YazilarNck yaziic">'+nduzelt(P.kull)+'</span>';
html+= '<span class="yaziic">&gt;</span><span id="yaziID" class="yaziic">&nbsp;'+ mesaj+'</span>';
html+= '</div>';
var lgif = $(html).find(".upimage");
lgif.on("load",function(){lobiscrl();})
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);

return;
}
if(akmt=="OGIF")
{
var P = bilgi[0];
var nick = P.kull;
if(P.kull==mydata.kull) nick= P.kull2;
if($(mydata.pencere["private"+nick]).length<1)
{
ozelac(nick,0);
}	
P.msj = '<img src="' + baseUrlA + 'resupload/'+P.msj+'?ver=gif" class="upimage" id="upimage" />';
ozelyaz(P);
return;
}
if(akmt=="MGIF")
{
var P = bilgi[0];
var mesaj = '<img src="' + baseUrlA + 'resupload/'+P.msj+'?ver=gif" class="upimage" id="upimage" />'
if(P.nrnk !="" && P.nrnk !="0")
{
P.yrnk = "YaziRenk"+P.yrnk;
P.nrnk = "NickRenk"+P.nrnk    
}
else
{
if(strInt(P.yetki)>0)
{
var pd = mydata.adminduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.yetki)});
if(pd)P.nrnk  = pd.grn;
}
if(strInt(P.prem)>0)
{
var pd = mydata.premduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.prem)});
if(pd)P.nrnk  = pd.grn;
}
}
if(P.yrnk !="" && P.yrnk !="0")
{
}
else
{
if(strInt(P.yetki)>0)
{
var pd = mydata.adminduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.yetki)});
if(pd)P.yrnk  = pd.grn;
}
if(strInt(P.prem)>0)
{
var pd = mydata.premduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.prem)});
if(pd)P.yrnk  = pd.grn;
}
}
var html = '<div class="RenkNickMesajSatiriOzel Yazilar OrtaFont"><span class="yaziic">&lt;</span>';
html+= '<span id="nickID" class="'+P.nrnk+' YazilarNck yaziic">'+nduzelt(P.kull)+'</span>';
html+= '<span class="yaziic">&gt;</span><span id="yaziID" class="'+P.yrnk+' YazilarNck yaziic">&nbsp;'+ mesaj+'</span>';
html+= '</div>';
$(mydata.pencere["masa"+P.no]).find("#MasaYaziTahtasi").append(html);
masascrl(P.no);    
if(!$(mydata.tablar["masa"+P.no]).hasClass("tabAktif"))
{
$(mydata.tablar["masa"+P.no]).addClass("tabYeniVeri");
}
return
}
}
function lobiscrl() {
if (mydata.tablar["lobi0"].hasClass("tabAktif")) {	
    var ldiv = $(mydata.pencere['lobi0']);
    var sacik = ldiv.find("#SalonScrollKaydir");
    var tahta = ldiv.find("#SalonYaziTahtasi");
    var tahtaEl = tahta[0]; 
    if (sacik.is(':checked') && tahtaEl) {
        tahtaEl.scrollTop = tahtaEl.scrollHeight;
    }
    var pst = mydata.lobidata.yetkis != "0" ? mydata.lobidata.maxsatira : mydata.lobidata.maxsatir;
    while (tahtaEl.childElementCount > pst) {
     tahtaEl.firstElementChild.remove();
    }
}
}
function ozelscrl(e) {
    e = String(e).replace("private", "");
    var ldiv = $(mydata.pencere['private' + e]);
	
    if (!ldiv || ldiv.hasClass("Gizli")) return; 
    var sacik = ldiv.find("#OzelScrollKaydir");
    var tahta = ldiv.find("#OzelYaziTahtasi");
    var tahtaEl = tahta[0];
    if (sacik.is(':checked') && tahtaEl) {
        tahtaEl.scrollTop = tahtaEl.scrollHeight;
    }
    var pst = (mydata.lobidata.yetkis != "0") ? mydata.lobidata.maxsatira : mydata.lobidata.maxsatir;
    if (tahtaEl) {
        while (tahtaEl.childElementCount > pst) {
            tahtaEl.firstElementChild.remove();
        }
    
	}
}
function admscrl(e) {
    var ldiv = $(mydata.pencere['admin' + e]);
	
    if (!ldiv || ldiv.hasClass("Gizli")) return; 
    var sacik = ldiv.find("#OzelScrollKaydir");
    var tahta = ldiv.find("#OzelYaziTahtasi");
    var tahtaEl = tahta[0];
    if (sacik.is(':checked') && tahtaEl) {
        tahtaEl.scrollTop = tahtaEl.scrollHeight;
    }
    var pst = 500; 
    if (tahtaEl) {
        while (tahtaEl.childElementCount > pst) {
            tahtaEl.firstElementChild.remove();
        }
    }
	
}
function masascrl(e) {
    e = String(e).replace("masa", "");
	var ldiv = $(mydata.pencere['masa' + e]);
	if (!ldiv || ldiv.hasClass("Gizli")) return; 
    var sacik = ldiv.find("#MasaScrollKaydir");
    var tahta = ldiv.find("#MasaYaziTahtasi");
    var tahtaEl = tahta[0];

    if (sacik.is(':checked') && tahtaEl) {
        tahtaEl.scrollTop = tahtaEl.scrollHeight;
    }
    var pst = mydata.lobidata.yetkis != "0" ? mydata.lobidata.maxsatira : mydata.lobidata.maxsatir;
    while (tahtaEl.childElementCount > pst) {
        tahtaEl.firstElementChild.remove();
    }
	
}
function kmasa(gelen)
{
var akmt = gelen.altkmt; 
var bilgi = gelen.param;

if(akmt=="ISMARLASORU")
{
P = bilgi[0];
var ism = window.AyarIsmarlaListe[P.ind][1];
var typ = "";
if(P.tip == "2") typ= P.no+' numaral� masaya ';  
dialogonay('<div id="Dlgicerik">'+typ+ism+' g�ndermek istedi�inize emin misiniz?<br>Bu �smarlaman�z, <b>'+P.spuan+'</b> olan toplam puan�n�zdan, <b>'+P.puan+'</b> puan eksiltecektir.</div>','Onay Sorusu',function()
{
ws.send(jsy({ "proto": "Mtr697", "veri": [{"prm":"MASA"},{"prm":"ISMARLAONAY"},{"prm":P.no},{"prm":P.tip},{"prm":P.ind},{"prm":P.ext}]}));	  	
}
);
return;
}
if(akmt=="MASASOHBETTEMIZLE")
{
P = bilgi[0];
var htm = "*** Masa Sohbeti "+P.kim+" taraf�ndan, temizlendi.";
var html = '<div class="RenkSohbetTemizlendi Yazilar OrtaFont">'+htm+'</div>';
var mmasa = $(mydata.pencere["masa"+P.no]);
if(mmasa.length>0)
{
if(mydata.lobidata.yetkis<2)mmasa.find("#MasaYaziTahtasi").html("");
mmasa.find("#MasaYaziTahtasi").append(html);	
masascrl(P.no);
}
}
if(akmt=="OKEYAYAR")
{
P = bilgi[0];
mydata.lobidata.jo = P.jo;
return;
}
if(akmt=="BATAKAYAR")
{
P = bilgi[0];
mydata.lobidata.jo = P.jo;
return;
}
if(akmt=="MASACMDKENDISI")
{
P = bilgi[0];
dialoguyari("Bu i�levi kendi �zerinizde uygulayamazs�n�z.","Hata",null);
return;
}
if(akmt=="MSDF")
{
P = bilgi[0];
var mmasa = $(mydata.pencere["masa"+P.no]);
if(mmasa.length>0)
{
var html = '<div class="RenkMasaAyarDegisti Yazilar OrtaFont">'+P.msj+'</div>';
mmasa.find("#MasaYaziTahtasi").append(html);	
masascrl(P.no);
}
return;
}
if(akmt=="ISMARLADI")
{
P = bilgi[0];
var mmasa = $(mydata.pencere["masa"+P.no]);
if(mmasa.length>0)
{
var ism = window.AyarIsmarlaListe[P.ind];
var typ = "herkese ";
if(P.tip == "2")
{
var html = '<div class="IsmarlaYazi"><img id="imgID" src="'+baseUrlA + ism[3]+'?ver='+Mtrv97+'" class="IconIsmarlaYazi"><div class="RenkIsmarlamaSatiri Yazilar OrtaFont"><span id="msgID" class="YazilarIsmarlaHnd yaziic">*** <span class="NickRenk'+P.nrnk+' YazilarNck yaziic">'+nduzelt(P.kull)+'</span> masadaki herkese '+ ism[1]+' '+ism[2]+'</span></div></div>';
mmasa.find("#MasaYaziTahtasi").append(html);	
masascrl(P.no);
}
else if(P.tip == "3")
{
var html = '<div class="IsmarlaYazi"><img id="imgID" src="'+baseUrlA + ism[3]+'?ver='+Mtrv97+'" class="IconIsmarlaYazi"><div class="RenkIsmarlamaSatiri Yazilar OrtaFont"><span id="msgID" class="YazilarIsmarlaHnd yaziic">*** <span class="NickRenk'+P.nrnk+' YazilarNck yaziic">'+nduzelt(P.kull)+'</span> kullan�c�s� '+P.hedef+' kullan�c�s�na '+ ism[1]+' '+ism[2]+'</span></div></div>';
mmasa.find("#MasaYaziTahtasi").append(html);	
masascrl(P.no);	
}
}
return;
}
if(akmt=="SIFRELIMASA")
{
var sifreIstegi = bilgi[0]; // Ba�ka WS mesajlar� bu iste�in masa numaras�n� de�i�tiremez.
var bsl = "�ifreli Masa";
if(sifreIstegi.tip!="0")  bsl = "Girilen �ifreli Yanl��";
dialoginput(bsl,"�ifre",function(varible){
if(varible.length<4)
{
dialoguyari("Masa �ifresi en az 4 karakter olmal�","hata",null);	
return false;	
}
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":sifreIstegi.kmt},{"prm":sifreIstegi.no},{"prm":sifreIstegi.yer},{"prm":varible},{"prm":sifreIstegi.token || ""}]};
ws.send(jsy(gdata));  
$("#modalOkeyMasaAyar").removeClass("show");
$("#modalInput").find("#DlgButonKapat").trigger("click");	
})
return;
}
if(akmt=="MASAYADAVET") {
    if (String(mydata.lobidata.dvt) === '1') return;
    var davet = bilgi[0];
    if (!davet || !davet.no || !davet.token) return;
    masaDavetiSirayaEkle({
        no: davet.no, kull: davet.kull, token: davet.token,
        ayarstr: davet.ayarstr, sure: davet.sure, geldi: Date.now()
    });
    return;
}
if(akmt=="DAVETSONUC") {
    var cevap = bilgi[0];
    if (!cevap) return;
    var modal = $("#modalMasaDavet");
    if (String(cevap.ok) === '1') {
        if (String(modal.data('masa-no')) === String(cevap.no)) {
            modal.find('#DavetNickler .SalonNickListeTekil').filter(function(){
                return $(this).attr('data-davet-nick') === String(cevap.kull);
            }).remove();
            if (!modal.find('#DavetNickler .SalonNickListeTekil').length) modal.removeClass('show');
            else if (!modal.find('#DavetNickler .SeciliNick').length)
                modal.find('#DavetNickler .SalonNickListeTekil:first').addClass('SeciliNick');
        }
    } else {
        dialoguyari(cevap.msg || 'Davet g�nderilemedi.', 'Davet', null);
    }
    return;
}

if(akmt=="MASAKULLBANACILDI")
{
var P=bilgi[0];
dialoguyari(P.kimi + " kullan�c�s�n�n Masa Ban� silindi","Hata",null);	
}

if(akmt=="BANLISTESI")
{
if(bilgi.length<1)
{
dialoguyari("Masa Ban listesi bo�.","Bilgi",null);
return;	
}	
$("#modalMasaBan").addClass("show");
$("#modalMasaBan").find("#DlgButonKapat, #DlgButonIptal").off("click");
$("#modalMasaBan").find("#DlgButonKapat,#DlgButonIptal").on("click",function(){$("#modalMasaBan").removeClass("show");});
$("#modalMasaBan").find("#DlgButonTamam").off("click");
$("#modalMasaBan").find("#DlgButonTamam").on("click",function(){
var secili = $("#MasaBanNickler").find(".SeciliNick").find("#nick").text();
if(secili)
{
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"MASADANBANSIL"},{"prm":P.no},{"prm":secili}]};
ws.send(jsy(gdata));
$("#modalMasaBan").removeClass("show");	
}
else
{
dialoguyari("L�tfen ban� a��lacak nick se�in","Hata",null);	

}
});
$("#modalMasaBan").find("#MasaBanNickler").empty();
for(i=0;i<bilgi.length;i++)
{
P = bilgi[i];
var htm= '<div id="ozellikler' + i + '" class="Nickler ozellikler';
if(i==0)htm+= ' SeciliNick';
htm+= '"><div id="nick" style="display: none;">'+P.nick+'</div><div id="SalonNickListeNickStr">'+P.nick+'</div></div>';
var elem = $(htm);
elem.on("click",function(){
$("#MasaBanNickler").find(".SeciliNick").removeClass("SeciliNick");
$(this).addClass("SeciliNick")});
$("#modalMasaBan").find("#MasaBanNickler").append(elem);
}

return;
}
if(akmt=="IZLEYICIYEKAPALI")
{
var P = bilgi[0];
var html ='<div class="RenkMasaOyunOynuyorsunuz Yazilar OrtaFont">*** '+P.no+' numaral� masa izleyiciye kapal�d�r.</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();	
return;
}
if(akmt=="MESAJILETILEMEDI")
{
var P = bilgi[0];
var mmasa = $(mydata.pencere["masa"+P.no]);
if(mmasa.length>0)
{
var htmm =	'*** '+P.sebep;
var html = '<div class="RenkMasaMesajinizIletilemedi Yazilar OrtaFont"><span id="msgID" class="YazilarNckMasa yaziic">'+htmm+'</span></div>';
mmasa.find("#MasaYaziTahtasi").append(html);	
masascrl(P.no);
}
return;
}
if(akmt=="MASAAYAR2")
{
var M = bilgi[0];
masadiv = mydata.masalard["masa_"+M.no];
"1" == M.izlyc ? izle = "�zleyiciye A��k" : izle = "�zleyiciye Kapal�"; 
masadiv.find("#Mtr62BilgiIzlyc").html(izle);
var maindiv = $(mydata.pencere["masa"+M.no]); 
stikhtml = "";
if("undefined"  !== typeof M.shbt && M.shbt=="1") {stikhtml+="Sohbet A��k";}else{stikhtml+="Sohbet Kapal�";}
stikhtml+="<br>";
if("undefined"  !== typeof M.izlyc && M.izlyc=="1") {stikhtml+="�zleyiciye A��k";}else{stikhtml+="�zleciye Kapal�";}
if("undefined"  !== typeof M.om && M.om=="1") {stikhtml+="<br>�zel Masa";}
if("undefined"  !== typeof M.sf && M.sf=="1") {stikhtml+="<br>�ifreli Masa";}
maindiv.find('#MasaAyarlarDiv2').html(stikhtml);
var masa = mydata.masadata[M.no];
var html = '';

if("undefined" === typeof M.kim)
{
if(masaTipi(M) == "BTK")
{
html+= '<div class="RenkAyarlarDegisim Yazilar OrtaFont">*** Batak i�in El->Puan katsay�s� : '+mydata.lobidata.mkatsayi+'</div>'; 	
}
else
{
html = '<div class="RenkAyarlarDegisim Yazilar OrtaFont">*** Masa puanlar� katsay�s� : '+mydata.lobidata.mkatsayi+'</div>'; 	
}
var htmm = "*** D�ello ";
masa.due == "0" ? htmm+= "Kapal�" : htmm+= "Puan� : <b>"+masa.due+"</b>";
maindiv.find("#MasaYaziTahtasi").append(html);	
var html = '<div class="RenkMasaAyarDegisti Yazilar OrtaFont"><span id="msgID" class="YazilarNckMasa yaziic">'+htmm+'</span></div>';
maindiv.find("#MasaYaziTahtasi").append(html);
var htmm = "*** �zleyici Giri�i";
M.izlyc == "1" ? htmm+= " A��k" : htmm+= " Kapal�";
var html = '<div class="RenkIzleyiciGirisiKapatildiAcildi Yazilar OrtaFont"><span id="msgID" class="YazilarNckMasa yaziic">'+htmm+'</span></div>';
maindiv.find("#MasaYaziTahtasi").append(html);	
var htmm = "*** Masa Sohbeti";
M.shbt == "1" ? htmm+= " A��k" : htmm+= " Kapal�";
var html = '<div class="RenkSohbetAcildiKapatildi Yazilar OrtaFont"><span id="msgID" class="YazilarNckMasa yaziic">'+htmm+'</span></div>';
maindiv.find("#MasaYaziTahtasi").append(html);	
masascrl(M.no);	
}
else
{
try{	
if("undefined"  !== typeof M.izlyc && "undefined"  !== typeof masa.izlyc && masa.izlyc != M.izlyc)
{
var htmm = "*** �zleyici Giri�i "+M.kim+" taraf�ndan";
M.izlyc == "1" ? htmm+= " A��ld�" : htmm+= " Kapat�ld�";
var html = '<div class="RenkIzleyiciGirisiKapatildiAcildi Yazilar OrtaFont"><span id="msgID" class="YazilarNckMasa yaziic">'+htmm+'</span></div>';
maindiv.find("#MasaYaziTahtasi").append(html);	
masascrl(M.no);
}
}
catch(e){}
try{
if("undefined"  !== typeof M.shbt && "undefined"  !== typeof masa.shbt && masa.shbt != M.shbt)
{
var htmm = "*** Masa Sohbeti "+M.kim+" taraf�ndan";
M.shbt == "1" ? htmm+= " A��ld�" : htmm+= " Kapat�ld�";
var html = '<div class="RenkSohbetAcildiKapatildi Yazilar OrtaFont"><span id="msgID" class="YazilarNckMasa yaziic">'+htmm+'</span></div>';
maindiv.find("#MasaYaziTahtasi").append(html);	
masascrl(M.no);
}
}
catch(e){}
}
if("undefined" !== typeof masa)
{
masa.izlyc = M.izlyc;
masa.om = M.om;
masa.shbt = M.shbt;
}
return;
}
if(akmt=="MASAAYAR")
{
var M = bilgi[0];
masadiv = mydata.masalard["masa_"+M.no];
if(masaTipi(M) == "BTK")
{
if(M.mtipi=="0") mtipi = "�haleli";
if(M.mtipi=="1") mtipi = "�hale (Artt�rmal�)";
if(M.mtipi=="2") mtipi = "Koz Ma�a";
if(M.mtipi=="2" && M.yan && M.yan !="0")mtipi+=" (Yan " + M.yan +")";
masadiv.find("#SalonMasaBatakListeBatakTipi").html(mtipi);	
}
else
{
"1" == M.gost ? gosterge = "G�stergeli" : gosterge = "G�stergesiz"; 
masadiv.find("#SalonMasaOkeyListeGosterge").html(gosterge);
"1" == M.renk ? renk = "Renkli" : renk = "Renksiz"; 
masadiv.find("#SalonMasaOkeyListeRenk").html(renk);
}
"1" == M.es ? esli = "E�li" : esli = "E�siz"; 
masadiv.find("#SalonMasaOkeyListeEs").html(esli);
masadiv.find("#Mtr62BilgiPuan").html(M.puan+pstr);
"1" == M.shbt ? sohbet = "Sohbet A��k" : sohbet = "Sohbet Kapal�"; 
masadiv.find("#Mtr62BilgiSohbet").html(sohbet);
if(M.om == "1")
{
masadiv.find("#Mtr62BilgiIconOzel").removeClass("Gizli");
}
else
{
masadiv.find("#Mtr62BilgiIconOzel").addClass("Gizli");	
}	
if(M.sf == "1")
{
masadiv.find("#Mtr62BilgiIconSifre").removeClass("Gizli");
}
else
{
masadiv.find("#Mtr62BilgiIconSifre").addClass("Gizli");	
}
if (!M.masano) M.masano = M.no;
var maindiv = $(mydata.pencere["masa"+M.no]); 
if(!M.masano)M.masano = M.no;
var stikhtml = "Masa # : "+M.masano+"<br>";
if("undefined"  !== typeof M.due && M.due!="0") {
stikhtml+="D�ello Masas�<br>"+parseInt(M.due).toLocaleString()+" Puan<br>";
masadiv.find("#Mtr62BilgiD").html("D�ello Masas�");
masadiv.find("#Mtr62BilgiDuello").html(parseInt(M.due).toLocaleString()+" Puan");
if(!masadiv.hasClass("Mtr62Kirmizi"))masadiv.addClass("Mtr62Kirmizi");
}else{
masadiv.removeClass("Mtr62Kirmizi");
masadiv.find("#Mtr62BilgiD").html("");
masadiv.find("#Mtr62BilgiDuello").html("");	
}
if(masaTipi(M) == "BTK")
{
if(M.mtipi=="0")stikhtml+="�haleli";
if(M.mtipi=="1")stikhtml+="�hale (Artt�rmal�)";
if(M.mtipi=="2")stikhtml+="Koz Ma�a";
if(M.mtipi=="2" && M.yan && M.yan !="0")stikhtml+=" (Yan " + M.yan +")";
stikhtml+="<br>";	
}
else
{

if("undefined"  !== typeof M.gost && M.gost=="1") {stikhtml+="G�stergeli";}else{stikhtml+="G�stergesiz";}
stikhtml+="<br>";
if("undefined"  !== typeof M.renk && M.renk=="1") {stikhtml+="Renkli";}else{stikhtml+="Renksiz";}
stikhtml+="<br>";
}
if("undefined"  !== typeof M.es && M.es=="1") {stikhtml+="E�li";}else{stikhtml+="E�siz";}	
stikhtml+="<br>";

stikhtml+= parseInt(M.puan).toLocaleString()+pstr+"<br>";
maindiv.find('#MasaAyarlarDiv').html(stikhtml);
var masa = mydata.masadata[M.no];
if("undefined" !== typeof masa)
{
masa.sf = "";
masa.es = "0";
masa.renk = "0";
masa.gost = "0";
masa.due = "0";
masa.mtipi = "0"
masa.puan = M.puan;
if("undefined" !== typeof  M.sf) masa.sf = M.sf; 
if("undefined" !== typeof  M.es)masa.es = M.es;
if("undefined" !== typeof  M.renk)masa.renk = M.renk;
if("undefined" !== typeof  M.gost)masa.gost = M.gost;
if("undefined" !== typeof  M.due)masa.due = M.due;
if("undefined" !== typeof  M.mtipi)masa.mtipi = M.mtipi;
}
return;
}
if(akmt=="BASLATILABILIR")
{
var P = bilgi[0];
var mmasa = $(mydata.pencere["masa"+P.no]); 
if(mmasa.length>0)
{
var htmm =	'*** Oyun '+P.kim+' taraf�ndan '+P.zaman+' saniye sonra ba�lat�labilir.';
var html = '<div class="RenkMasaOyunBaslatilabilir Yazilar OrtaFont"><span id="msgID" class="YazilarNckMasa yaziic">'+htmm+'</span></div>';
mmasa.find("#MasaYaziTahtasi").append(html);	
masascrl(P.no);
zmesaj(P.no,htmm,"4000");
}	
return;
}
if(akmt=="HATAMASA")
{
var P = bilgi[0];
var html ='<div class="RenkMasaOyunOynuyorsunuz Yazilar OrtaFont" style="background-color:red;color:white;">*** '+P.msj+'</div>';
$(mydata.pencere["masa"+P.no]).find("#MasaYaziTahtasi").append(html);
masascrl(P.no);  
}
if(akmt=="MMESAJ")
{
var P = bilgi[0];
var mdiv = mydata.pencere["masa"+P.no];
if(mdiv.length<1)return;
var mesaj = P.sesId ? sesMesajHTML(P) : smilekont(P.msj);
if(P.nrnk !="" && P.nrnk !="0")
{
P.yrnk = "YaziRenk"+P.yrnk;
P.nrnk = "NickRenk"+P.nrnk    
}
else
{
if(strInt(P.yetki)>0)
{
var pdA = mydata.adminduzeyleri.find(s => strInt(s.duzey) ===  strInt(P.yetki));
if(pdA)P.nrnk  = pdA.grn;
}
if(strInt(P.prem)>0)
{
var pd = mydata.premduzeyleri.find(s => strInt(s.duzey) ===  strInt(P.prem));
if(pd.length>0)P.nrnk  = pd[0].grn;
}
}
if(P.yrnk !="" && P.yrnk !="0")
{
}
else
{
if(strInt(P.yetki)>0)
{
var pdA = mydata.adminduzeyleri.find(s => strInt(s.duzey) ===  strInt(P.yetki));
if(pdA)P.yrnk  = pdA.grn;
}
if(strInt(P.prem)>0)
{
var pd = mydata.premduzeyleri.find(s => strInt(s.duzey) ===  strInt(P.prem));
if(pd)P.yrnk  = pd.grn;
}
}
var html = '<div class="RenkNickMesajSatiriOzel Yazilar OrtaFont"><span class="yaziic">&lt;</span>';
html+= '<span id="nickID" class="'+P.nrnk+' YazilarNck yaziic">'+nduzelt(P.kull)+'</span>';
html+= '<span class="yaziic">&gt;</span><span id="yaziID" class="'+P.yrnk+' YazilarNck yaziic">&nbsp;'+ mesaj+'</span>';
html+= '</div>';
mdiv.find("#MasaYaziTahtasi").append(html);
masascrl(P.no);    
if(!$(mydata.tablar["masa"+P.no]).hasClass("tabAktif"))
{
$(mydata.tablar["masa"+P.no]).addClass("tabYeniVeri");
}
if(P.kull != mydata.kull)
{
var mmesaj = mdiv.find(".Mtr6523")
  .filter(function() {
    return $(this).find("#MasaNickDiv").text() === P.kull;
  });
var bmd = "";
var buldu = mmesaj.attr("id");
if(buldu === "MasaNickUst")bmd="MasaMobilSohbetUst";
if(buldu === "MasaNickSol")bmd="MasaMobilSohbetSol";
if(buldu === "MasaNickSag")bmd="MasaMobilSohbetSag";
if(bmd == "")bmd= "MasaMobilIzlSohbet";	
if(!mdiv.find("#"+bmd).hasClass("Gizli") && "undefined" !== typeof kaldire["masa"+P.no+bmd]){clearTimeout(kaldire["masa"+P.no+bmd]);}
mdiv.find("#"+bmd).removeClass("Gizli");
mdiv.find("#"+bmd).html(mesaj);
kaldire["masa"+P.no+bmd] = setTimeout(function()
{mdiv.find("#"+bmd).addClass("Gizli");},1E4
);
}
return
}
if(akmt=="OYNUYORSUNUZ")
{
for(i=0;i<bilgi.length;i++)
{
var html ='<div class="RenkMasaOyunOynuyorsunuz Yazilar OrtaFont">*** Zaten '+bilgi[i].no+' numaral� masada oyun oynuyorsunuz.</div>';
mydata.pencere["lobi0"].find("#SalonYaziTahtasi").append(html);
lobiscrl();	
}
return;
}
if(akmt=="ZATENIZLIYORSUNUZ")
{
for(i=0;i<bilgi.length;i++)
{
var html ='<div class="RenkMasaOyunOynuyorsunuz Yazilar OrtaFont">*** Zaten '+bilgi[i].no+' numaral� masay� izliyorsunuz.</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();	
}
return;
}
if(akmt=="BANLISINIZ")
{
for(i=0;i<bilgi.length;i++)
{
var html ='<div class="RenkMasaOyunOynuyorsunuz Yazilar OrtaFont">*** '+bilgi[i].no+' numaral� masaya giri�iniz yasak (BAN).</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();	
}
return;
}
if(akmt=="IZLIYORSUNUZOTURAMAZSINIZ")
{
for(i=0;i<bilgi.length;i++)
{
var html ='<div class="RenkMasaOyunOynuyorsunuz Yazilar OrtaFont">*** Zaten '+bilgi[i].no+' numaral� masay� izliyorsunuz.</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();	
}
return;
}
if(akmt=="OTOPILOTACILDI")
{
bilgi.forEach(function(item)
{
if($(mydata.pencere["masa"+item.no]).length>0)mdiv = $(mydata.pencere["masa"+item.no]);	
mdiv.find("#MasaButonOtoPilot").prop("checked",true);	
mdiv.find(".otopilot").removeClass("off").addClass("on");	
zmesaj(item.no,"Oto Pilot A��ld�.","4000");	
});
return;
}
if(akmt=="OTOPILOTKAPATILDI")
{
bilgi.forEach(function(item)
{
if($(mydata.pencere["masa"+item.no]).length>0)mdiv = $(mydata.pencere["masa"+item.no]);	
mdiv.find("#MasaButonOtoPilot").prop("checked",false);	
mdiv.find(".otopilot").removeClass("on").addClass("off");	
zmesaj(item.no,"Oto Pilot Kapat�ld�.","4000");	
});
return;
}
if(akmt=="OYUNYETKIYOK")
{
for(i=0;i<bilgi.length;i++)
{
zmesaj(bilgi[i].no,"*** Masa opu siz de�ilsiniz.","4000");	
}
return
}
if(akmt=="OYUNBITTI")
{
for(i=0;i<bilgi.length;i++)
{
var bitenMasa = mydata.masadata[bilgi[i].no];
if(!bitenMasa) continue;
bitenMasa.taslars=[];
if(typeof TkM[bilgi[i].no] !== "undefined")clearTimeout(TkM[bilgi[i].no]);
zmesaj(bilgi[i].no,"Oyun Bitti.","4000");
var mdiv = $(mydata.pencere["masa"+bilgi[i].no]);
if(!mdiv.length)continue;
if(mydata.masadata[bilgi[i].no].op==mydata.kull)
{	
}
mdiv.find("#OkeyIstakaOrtaDiv").find("div.OkeyTasBoyutu").css("background-image","url('" + baseUrlA + "res/okey/tbos.png?ver="+Mtrv97+"'");
mdiv.find("#OkeyIstakaOrtaDiv").find("div.OkeyTasBoyutu").removeClass("OkeyTaslar");
mdiv.find("#OkeyIstakaOrtaDiv").find("div.OkeyTasBoyutu").addClass("OkeyTaslarBos");
mdiv.find("#OkeyTasAlaniAl").css("background-image","url('" + baseUrlA + "res/okey/tarka.png?ver="+Mtrv97+"'");
mdiv.find("#OkeyTasAlaniAl").hide();
mdiv.find("#OkeyTasAlaniAt").css("background-image","url('" + baseUrlA + "res/okey/tarka.png?ver="+Mtrv97+"'");
mdiv.find("#OkeyTasAlaniAt").hide();
mdiv.find("#OkeyTasAlaniAl1").css("background-image","url('" + baseUrlA + "res/okey/tarka.png?ver="+Mtrv97+"'");
mdiv.find("#OkeyTasAlaniAl2").css("background-image","url('" + baseUrlA + "res/okey/tarka.png?ver="+Mtrv97+"'");
mdiv.find("#OkeyTasAlaniCek").css("background-image","url('" + baseUrlA + "res/okey/tokey.png?ver="+Mtrv97+"'");
mdiv.find("#OkeyTasAlaniCek").hide();
mdiv.find("#OkeyTasAlaniGosterge").css("background-image","url('" + baseUrlA + "res/okey/tokey.png?ver="+Mtrv97+"'");
mdiv.find("#OkeyTasAlaniGosterge").hide();
mdiv.find("#OkeyOrtaTaslar").removeClass("MasaRenkSiraSizde");
mdiv.find("div.MasaNickOrtak").removeClass("MasaRenkAktif");
}
return;
}
if(akmt=="MASAIZLESAYI")
{
for(i=0;i<bilgi.length;i++)
{
$(mydata.masalard["masa_"+bilgi[i].no]).find("#Mtr62BilgiIzlycSayi").html("�zleyiciler : "+bilgi[i].sayi);
}
return;
}
if(akmt=="DURDURULDU")
{
(bilgi||[]).forEach(function(x){var m=mydata.masadata[x.no];if(m&&m.batakEs57){var d=Object.assign({},m.batakEs57,{oynanabilir:false});batakEsPanel57(d);}});
for(i=0;i<bilgi.length;i++)
{
var mdiv = mydata.pencere["masa"+bilgi[i].no];
if(!mdiv)return;
if("undefined" === typeof mydata.masadata[bilgi[i].no] && null === mydata.masadata[bilgi[i].no])return;
zmesaj(bilgi[i].no,"Oyun Durduruldu.","4000");
mdiv.find("#OkeyOrtaTaslar").removeClass("MasaRenkSiraSizde");
mdiv.find("div.MasaNickOrtak").removeClass("MasaRenkAktif");
mydata.masadata[bilgi[i].no].maser.stop();
}
return;
}
if(akmt=="BASLATILDI")
{
for(i=0;i<bilgi.length;i++)
{
var mdiv = mydata.pencere["masa"+bilgi[i].no];
if(!mdiv)return;

zmesaj(bilgi[i].no,"Oyun Ba�lat�ld�","4000");
var htm = "*** Oyun "+bilgi[i].p1+" taraf�ndan ba�lat�ld�.";
var html = '<div class="RenkOyunBaslatildi Yazilar OrtaFont">'+htm+'</div>';
if($(mydata.pencere["masa"+bilgi[i].no]).length>0)
{
$(mydata.pencere["masa"+bilgi[i].no]).find("#MasaYaziTahtasi").append(html);
masascrl(bilgi[i].no);
if(bilgi[i].p1 != "(System)" && mydata.lobidata.dueses == "1" && mydata.lobidata.ses=="0" && mydata.masadata[bilgi[i].no].due != "0" && mydata.masadata[bilgi[i].no].P != "0")
{
document.getElementById("sesDuelloBasla").play();	
}

}
}
return;
}
if(akmt=="MESAJX")
{
for(i=0;i<bilgi.length;i++)
{
zmesaj(bilgi[i].no,bilgi[i].msg,bilgi[i].zaman)
}
return;
}
if(akmt=="MASAPUANLSTOK")
{
mydata.masapuanlari = [];	
mydata.masapuanlari = bilgi;
var diz = $("#yenimasamodal").find("#okeymasaac").find("#DlgOkeySlctKacEl");
var diza = $("#modalOkeyMasaAyar").find("#DlgOkeySlctAyarKacEl");
var dizB = $("#yenimasamodal").find("#batakmasaac").find("#DlgBatakSlctKacEl");
var dizP = $("#yenimasamodal").find("#pistimasaac").find("#DlgPistiSlctKacEl");
var dizBa = $("#modalBatakMasaAyar").find("#DlgBatakSlctAyarKacEl");
diz.empty();
diza.empty();
dizB.empty();
dizBa.empty();
dizP.empty();
for(a=0;a<mydata.masapuanlari.length;a++)
{
var dP = mydata.masapuanlari[a].puan;
if("undefined" !==  typeof dP && "" != dP)
{
let pstrs = mydata.masapuanlari[a].otipi=="BTK" ? ' El' : ' Say\u0131';
if(mydata.masapuanlari[a].otipi=="BTK") dP=String(dP).trim().replace(/\s*(?:Say\u0131|El)$/i,'');
	
var dhtm = '<option value="'+mydata.masapuanlari[a].val+'">'+dP+pstrs+'</option>'; 
if(mydata.masapuanlari[a].otipi=="OKY")diz.append(dhtm);
if(mydata.masapuanlari[a].otipi=="OKY")diza.append(dhtm);
if(mydata.masapuanlari[a].otipi=="BTK")dizB.append(dhtm);
if(mydata.masapuanlari[a].otipi=="BTK")dizBa.append(dhtm);
}
}
return;
}
if(akmt=="MASAPUANDSTOK")
{
mydata.duellopuanlari = [];	
mydata.duellopuanlari = bilgi;
var diz = $("#yenimasamodal").find("#okeymasaac").find("#DlgOkeySlctDuello");
var diza = $("#modalOkeyMasaAyar").find("#DlgOkeySlctDuello");
var dizB = $("#yenimasamodal").find("#batakmasaac").find("#DlgBatakSlctDuello");
var dizBa = $("#modalOkeyMasaAyar").find("#DlgBatakSlctDuello");
diz.html("<option value='0'>Kapal�</option>");
diza.html("<option value='0'>Kapal�</option>");
dizB.html("<option value='0'>Kapal�</option>");
dizBa.html("<option value='0'>Kapal�</option>");
for(a=0;a<mydata.duellopuanlari.length;a++)
{
var dP = mydata.duellopuanlari[a].puan;
if("undefined" !==  typeof dP && "" != dP)
{	
var dhtm = '<option value="'+dP+'">'+strInt(dP).toLocaleString("tr-TR")+' Puan</option>'; 
if(mydata.duellopuanlari[a].otipi=="OKY")diz.append(dhtm);
if(mydata.duellopuanlari[a].otipi=="OKY")diza.append(dhtm);
if(mydata.duellopuanlari[a].otipi=="BTK")dizB.append(dhtm);
if(mydata.duellopuanlari[a].otipi=="BTK")dizBa.append(dhtm);
}
}
return;
}

if (akmt == "MASAAC1") {
    mydata.masalar = bilgi.filter(function(item){ return lobiOyunIzinli(masaTipi(item)); });
	 mydata.masalar.reverse();
    var docFrag = document.createDocumentFragment();
    mydata.masalar.forEach(function(item) {
        item.no = strInt(item.no);
        var mdv = masaekle(item, false); 
        mydata.masalard["masa_" + item.no] = mdv;
        docFrag.appendChild(mdv[0]);
    });
    $(mydata.pencere["lobi0"]).find('#SalonMasalar').html(docFrag);
    if(window.Mtr101 && lobiOyunIzinli('101'))window.Mtr101.send('LIST');
    if(window.MtrPisti && lobiOyunIzinli('PST'))window.MtrPisti.send('LIST');
    if(window.MtrTavla && lobiOyunIzinli('TAV'))window.MtrTavla.send('LIST');
    m101SortLobby();
    masaTipiFiltresiYenile();
    $(mydata.pencere["lobi0"]).find('#SalonMasaContainer #Yukleniyor').addClass("Gizli");
    return;
}
if(akmt=="MASAAC")
{
bilgi.forEach(function(item)	
{
if (!lobiOyunIzinli(masaTipi(item))) return;
var mdv = masaekle(item); 
mydata.masalard["masa_"+item.no]=mdv;
mydata.masalar = mydata.masalar.filter(function(s){return strInt(s.no) != strInt(item.no)});
item.no = strInt(item.no);
mydata.masalar.push(item); 
});
m101SortLobby();
return;
}
 if(akmt=="MASAKAPAT")
{
bilgi.forEach(function(item)
{   
try
{
$(mydata.masalard["masa_"+item.no]).remove();
delete mydata.masalard["masa_"+item.no];
mydata.masalar = mydata.masalar.filter(s => strInt(s.no) !== strInt(item.no));
}
catch(e){console.warn(e)}    
});
return;
}
if(akmt=="MASAOTUR")
{
bilgi.forEach(function(item)
{  
var masadiv = $(mydata.masalard["masa_"+item.no]);
var masalar = mydata.masalar.find(s => strInt(s.no) === strInt(item.no));
if (!masalar) return;
var uavatar = '';
var ubul = mydata.users.find(s => s.kull === item.kull);
if(ubul)uavatar = ubul.avtr;
if(uavatar.indexOf('http')<0)uavatar + baseUrl + uavatar;
if(item.yer=="0")
{
masadiv.find("#SalonMasaUstButon").addClass("Gizli");    
masadiv.find("#SalonMasaUstNick").removeClass("Gizli");    
masadiv.find("#SalonMasaUstNickID").html(item.kull);
masadiv.find("#SalonMasaUstNick").off("click");
masadiv.find("#SalonMasaUstNick").on("click",function(){ozelac(item.kull,1)});   
masadiv.find("#SalonMasaUstNickImg").attr("src",uavatar);
masalar.n1 = item.kull;
masalar.nm1 = "1";   
}    
if(item.yer=="1")
{
masadiv.find("#SalonMasaSolButon").addClass("Gizli");    
masadiv.find("#SalonMasaSolNick").removeClass("Gizli");    
masadiv.find("#SalonMasaSolNickID").html(item.kull);
masadiv.find("#SalonMasaSolNick").off("click");
masadiv.find("#SalonMasaSolNick").on("click",function(){ozelac(item.kull,1)});   
masadiv.find("#SalonMasaSolNickImg").attr("src",uavatar);
masalar.n2 = item.kull;
masalar.nm2 = "1"; 
}      
if(item.yer=="2")
{
masadiv.find("#SalonMasaAltButon").addClass("Gizli");    
masadiv.find("#SalonMasaAltNick").removeClass("Gizli");    
masadiv.find("#SalonMasaAltNickID").html(item.kull) ;
masadiv.find("#SalonMasaAltNick").off("click");
masadiv.find("#SalonMasaAltNick").on("click",function(){ozelac(item.kull,1)});   
masadiv.find("#SalonMasaAltNickImg").attr("src",uavatar);    
masalar.n3 = item.kull;
masalar.nm3 = "1";     
}   
if(item.yer=="3")
{
masadiv.find("#SalonMasaSagButon").addClass("Gizli");    
masadiv.find("#SalonMasaSagNick").removeClass("Gizli");    
masadiv.find("#SalonMasaSagNickID").html(item.kull); 
masadiv.find("#SalonMasaSagNick").off("click");
masadiv.find("#SalonMasaSagNick").on("click",function(){ozelac(item.kull,1)});   
masadiv.find("#SalonMasaSagNickImg").attr("src",uavatar);   
masalar.n4 = item.kull;
masalar.nm4 = "1";    
}      
$(mydata.usersd[item.kull]).find("#SalonNickListeMasaStr").html(item.no);    
var oturanUye = mydata.users.find(s => s.kull == item.kull);
if (oturanUye) oturanUye.masa = item.no;    
});
return;
}
if(akmt=="IZLCIKART")
{
bilgi.forEach(function(item)
{   
if(item.kull==mydata.kull)
{
var tabdiv = mydata.tablar["masa"+item.no];
if("undefined" !== tabdiv && null != tabdiv && tabdiv.hasClass("tabAktif"))mydata.tablar["lobi0"].trigger("click");
if (mydata.masadata && mydata.masadata[item.no]) mydata.masadata[item.no].taslars = [];
if("undefined"  !== typeof mydata.masadata && "undefined" !== typeof mydata.masadata[item.no]) mydata.masadata[item.no].maser.stop();
$(mydata.pencere["masa"+item.no]).remove();
if("undefined" !== tabdiv && null != tabdiv)$(tabdiv).remove();
delete mydata.tablar["masa"+item.no];
delete mydata.pencere["masa"+item.no];
if("undefined" !== typeof masadata) delete masadata[item.no];
var htm = item.no+" Nolu masadan ayr�ld�n�z, ("+item.cks+")";   
var html = '<div class="RenkMasadanAyrildiniz Yazilar OrtaFont">'+htm+'</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();
}
});
}
if(akmt=="NICKCIKART")
{
bilgi.forEach(function(item)
{    
if(item.kull==mydata.kull)
{
var tabdiv = mydata.tablar["masa"+item.no];
if("undefined" !== tabdiv && null != tabdiv && tabdiv.hasClass("tabAktif"))mydata.tablar["lobi0"].trigger("click");
if (mydata.masadata && mydata.masadata[item.no]) mydata.masadata[item.no].taslars = [];
if("undefined"  !== typeof mydata.masadata && "undefined" !== typeof mydata.masadata[item.no]) mydata.masadata[item.no].maser.stop();
$(mydata.pencere["masa"+item.no]).remove();
if("undefined" !== tabdiv && null != tabdiv)$(tabdiv).remove();
delete mydata.tablar["masa"+item.no];
delete mydata.pencere["masa"+item.no];
if("undefined" !== typeof masadata) delete masadata[item.no];
var htm = item.no+" Nolu masadan ayr�ld�n�z, ("+item.cks2+")";   
var html = '<div class="RenkMasadanAyrildiniz Yazilar OrtaFont">'+htm+'</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();
}
var masadiv = $(mydata.masalard["masa_"+item.no]);  
var mdiv = mydata.pencere["masa"+item.no];
var byer = null;
var uyer = null;
var masavar=0;
if(mdiv)
{	
var masadata = mydata.masadata[item.no];
var html = '<div class="RenkMasaNickAyrildi Yazilar OrtaFont">*** '+item.kull+' masadan ayr�ld� ('+item.cks2+').</div>';
mdiv.find("#MasaYaziTahtasi").append(html);
masascrl(item.no);
}
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
var masalar = mydata.masalar.find(s => strInt(s.no) === strInt(item.no));
if(!masalar)return;
if(masalar.n1 == item.kull)
{
masadiv.find("#SalonMasaUstButon").removeClass("Gizli");    
masadiv.find("#SalonMasaUstNick").addClass("Gizli");    
masadiv.find("#SalonMasaUstNickID").html("");
masadiv.find("#SalonMasaUstNick").off("click");
masalar.n1 = "?";
masalar.nm1 = "0";	
uyer = 0;
}
if(masalar.n2 == item.kull)
{
masadiv.find("#SalonMasaSolButon").removeClass("Gizli");    
masadiv.find("#SalonMasaSolNick").addClass("Gizli");    
masadiv.find("#SalonMasaSolNickID").html("");
masadiv.find("#SalonMasaSolNick").off("click");
masalar.n2 = "?";
masalar.nm2 = "0";
uyer = 1;	
}
if(masalar.n3 == item.kull)
{
masadiv.find("#SalonMasaAltButon").removeClass("Gizli");    
masadiv.find("#SalonMasaAltNick").addClass("Gizli");    
masadiv.find("#SalonMasaAltNickID").html(""); 
masadiv.find("#SalonMasaAltNick").off("click");
masalar.n3 = "?";
masalar.nm3 = "0";
uyer = 2;
}
if(masalar.n4 == item.kull)
{
masadiv.find("#SalonMasaSagButon").removeClass("Gizli");    
masadiv.find("#SalonMasaSagNick").addClass("Gizli");    
masadiv.find("#SalonMasaSagNickID").html(""); 
masadiv.find("#SalonMasaSagNick").off("click");
masalar.n4 = "?";
masalar.nm4 = "0";
uyer=3;
}
if(byer != null)
{
var uyer = strInt(uyer);
var byer = strInt(byer);
var myer = (uyer-byer);
if(myer<0) {myer=myer+4;}
if(myer==0 && mdiv!==null)
{
mdiv.find("#MasaNickAlt").find("#MasaResimImg").attr("src",baseUrlA + "res/avatarsaydam.png?ver="+Mtrv97+"");
mdiv.find("#MasaNickAlt").find("#MasaNickDiv").empty();
mdiv.find("#MasaNickAlt").find("#MasaButonBotArti").removeClass("Gizli");
mdiv.find("#MasaNickAlt").find("#MasaNickDiv").addClass("Gizli");
mdiv.find("#MasaNickAlt").off("click");
}
if(myer==1 && mdiv!==null)
{
mdiv.find("#MasaNickSag").find("#MasaResimImg").attr("src",baseUrlA + "res/avatarsaydam.png?ver="+Mtrv97+"");
mdiv.find("#MasaNickSag").find("#MasaNickDiv").empty();
mdiv.find("#MasaNickSag").find("#MasaButonBotArti").removeClass("Gizli");
mdiv.find("#MasaNickSag").find("#MasaNickDiv").addClass("Gizli");
mdiv.find("#MasaNickSag").off("click");
}
if(myer==2 && mdiv!==null)
{
mdiv.find("#MasaNickUst").find("#MasaResimImg").attr("src",baseUrlA + "res/avatarsaydam.png?ver="+Mtrv97+"");
mdiv.find("#MasaNickUst").find("#MasaNickDiv").empty();
mdiv.find("#MasaNickUst").find("#MasaButonBotArti").removeClass("Gizli");
mdiv.find("#MasaNickUst").find("#MasaNickDiv").addClass("Gizli");
mdiv.find("#MasaNickUst").off("click");
}
if(myer==3 && mdiv!==null)
{
mdiv.find("#MasaNickSol").find("#MasaResimImg").attr("src",baseUrlA + "res/avatarsaydam.png?ver="+Mtrv97+"");
mdiv.find("#MasaNickSol").find("#MasaNickDiv").empty();
mdiv.find("#MasaNickSol").find("#MasaButonBotArti").removeClass("Gizli");
mdiv.find("#MasaNickSol").find("#MasaNickDiv").addClass("Gizli");
mdiv.find("#MasaNickSol").off("click");
}
}
if(masavar==1)
{
masadata.users = masadata.users.filter(function(s){return s.kull!=item.kull});
if("undefined" !== typeof masadata.userdiv[item.kull] && null != masadata.userdiv[item.kull])
{
$(masadata.userdiv[item.kull]).remove();
delete masadata.userdiv[item.kull];
}
}
});
return;
}
if(akmt=="NICKCIKARTK")
{
let jrk = "Oyuncu Bekliyor";
bilgi.forEach(function(item)
{    
if(item.kull==mydata.kull)
{
var tabdiv = mydata.tablar["masa"+item.no];
if("undefined" !== tabdiv && null != tabdiv && tabdiv.hasClass("tabAktif"))mydata.tablar["lobi0"].trigger("click");
if (mydata.masadata && mydata.masadata[item.no]) mydata.masadata[item.no].taslars = [];
if("undefined"  !== typeof mydata.masadata && "undefined" !== typeof mydata.masadata[item.no]) mydata.masadata[item.no].maser.stop();
$(mydata.pencere["masa"+item.no]).remove();
if("undefined" !== tabdiv && null != tabdiv)$(tabdiv).remove();
delete mydata.tablar["masa"+item.no];
delete mydata.pencere["masa"+item.no];
if("undefined" !== typeof masadata) delete masadata[item.no];
var htm = item.no+" Nolu masadan ayr�ld�n�z, ("+item.cks2+")";   
var html = '<div class="RenkMasadanAyrildiniz Yazilar OrtaFont">'+htm+'</div>';
$(mydata.pencere["lobi0"]).find("#SalonYaziTahtasi").append(html);
lobiscrl();
}
var masadiv = $(mydata.masalard["masa_"+item.no]);  
var mdiv = mydata.pencere["masa"+item.no];
var byer = null;
var uyer = null;
var masavar=0;
if(mdiv)
{	
var masadata = mydata.masadata[item.no];
var html = '<div class="RenkMasaNickAyrildi Yazilar OrtaFont">*** '+item.kull+' masadan ayr�ld� ('+item.cks2+').</div>';
mdiv.find("#MasaYaziTahtasi").append(html);
masascrl(item.no);
}
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
var masalar = mydata.masalar.find(s => strInt(s.no) === strInt(item.no));
if(!masalar)return;
if(masalar.n1 == item.kull)
{
masadiv.find("#SalonMasaUstNickID").html(jrk);
masadiv.find("#SalonMasaUstNickImg").attr("src",baseUrlA + "res/bekle.gif?ver="+Mtrv97+"");
masadiv.find("#SalonMasaUstNick").off("click");
masalar.n1 = "?";
masalar.nm1 = "3";	
uyer = 0;
}
if(masalar.n2 == item.kull)
{
masadiv.find("#SalonMasaSolNickID").html(jrk);
masadiv.find("#SalonMasaSolNick").html(jrk);
masadiv.find("#SalonMasaSolNickImg").attr("src",baseUrlA + "res/bekle64.gif?ver="+Mtrv97+"");
masadiv.find("#SalonMasaSolNick").off("click");
masalar.n2 = "?";
masalar.nm2 = "3";
uyer = 1;	
}
if(masalar.n3 == item.kull)
{
masadiv.find("#SalonMasaAltNickID").html(jrk); 
masadiv.find("#SalonMasaAltNickImg").attr("src",baseUrlA + "res/bekle64.gif?ver="+Mtrv97+"");
masadiv.find("#SalonMasaAltNick").off("click");
masalar.n3 = "?";
masalar.nm3 = "3";
uyer = 2;
}
if(masalar.n4 == item.kull)
{
masadiv.find("#SalonMasaSagNickID").html(jrk);
masadiv.find("#SalonMasaSagNickImg").attr("src",baseUrlA + "res/bekle64.gif?ver="+Mtrv97+"");
masadiv.find("#SalonMasaSagNick").off("click");
masalar.n4 = "?";
masalar.nm4 = "3";
uyer=3;
}
if(byer != null)
{
var uyer = strInt(uyer);
var byer = strInt(byer);
var myer = (uyer-byer);
if(myer<0) {myer=myer+4;}
if(myer==0 && mdiv!==null)
{
mdiv.find("#MasaNickAlt").find("#MasaResimImg").attr("src",baseUrlA + "res/bekle64.gif?ver="+Mtrv97+"");
mdiv.find("#MasaNickAlt").find("#MasaNickDiv").html(jrk);
mdiv.find("#MasaNickAlt").off("click");
}
if(myer==1 && mdiv!==null)
{
mdiv.find("#MasaNickSag").find("#MasaResimImg").attr("src",baseUrlA + "res/bekle64.gif?ver="+Mtrv97+"");
mdiv.find("#MasaNickSag").find("#MasaNickDiv").html(jrk);
mdiv.find("#MasaNickSag").off("click");
}
if(myer==2 && mdiv!==null)
{
mdiv.find("#MasaNickUst").find("#MasaResimImg").attr("src",baseUrlA + "res/bekle64.gif?ver="+Mtrv97+"");
mdiv.find("#MasaNickUst").find("#MasaNickDiv").html(jrk);
mdiv.find("#MasaNickUst").off("click");
}
if(myer==3 && mdiv!==null)
{
mdiv.find("#MasaNickSol").find("#MasaResimImg").attr("src",baseUrlA + "res/bekle64.gif?ver="+Mtrv97+"");
mdiv.find("#MasaNickSol").find("#MasaNickDiv").html(jrk);
mdiv.find("#MasaNickSol").off("click");
}
}
if(masavar==1)
{
masadata.users = masadata.users.filter(function(s){return s.kull !== item.kull});
if("undefined" !== typeof masadata.userdiv[item.kull] && null != masadata.userdiv[item.kull])
{
$(masadata.userdiv[item.kull]).remove();
delete masadata.userdiv[item.kull];
}
}
zmesaj(item.no,item.kull+ " masadan ayr�ld�.<br>Geri d�nmesi i�in 60 saniye bekleniyor.","60000");
});
return;
}
if(akmt=="XBASLADI")
{
bilgi.forEach(function(item)
{   
$(mydata.masalard["masa_"+item.no]).find("#Mtr62BilgiDurum").html("Oynan�yor");
if("undefined" !== typeof mydata.masadata[item.no])
{
var masa = $(mydata.pencere["masa"+item.no]);
if(masa.length>0)
{
masa.find("#OkeyIstakaYaziStr").addClass("Gizli");	
mydata.masadata[item.no].drm = 1;
}
}
});
return;
}
if(akmt=="XDURDU")
{
bilgi.forEach(function(item)
{  
$(mydata.masalard["masa_"+item.no]).find("#Mtr62BilgiDurum").html("Ba�lamad�");
if("undefined" !== typeof mydata.masadata[item.no])
{
if("undefined"  !== typeof mydata.masadata && "undefined" !== typeof mydata.masadata[item.no]) mydata.masadata[item.no].maser.stop();	
mydata.masadata[item.no].drm = item.drm;
if(mydata.masadata[item.no].op==mydata.kull)
{	
var masa = $(mydata.pencere["masa"+item.no]);
if(masa.length>0)
{
masa.find("#OkeyIstakaYaziStr").removeClass("Gizli");	
masa.find("#BatakDlgIhaleKozSec").addClass("Gizli");	
masa.find("#BatakDlgIhaleyeGir").addClass("Gizli");
masa.find("#BatakDlgElKacAlir").addClass("Gizli");
masa.find("#BatakSiraSizdeDiv").addClass("Gizli");
}
}
}
});
return;
}
if(akmt=="XDURDUK")
{
bilgi.forEach(function(item)
{  
$(mydata.masalard["masa_"+item.no]).find("#Mtr62BilgiDurum").html("Oyuncu Bekliyor");
if("undefined" !== typeof mydata.masadata[item.no])
{
if("undefined"  !== typeof mydata.masadata && "undefined" !== typeof mydata.masadata[item.no]) mydata.masadata[item.no].maser.stop();	
mydata.masadata[item.no].drm = 2;
if(mydata.masadata[item.no].op==mydata.kull)
{	
var masa = $(mydata.pencere["masa"+item.no]);
if(masa.length>0)
{
//masa.find("#OkeyIstakaYaziStr").removeClass("Gizli");	
//masa.find("#BatakDlgIhaleKozSec").addClass("Gizli");	
//masa.find("#BatakDlgIhaleyeGir").addClass("Gizli");
//masa.find("#BatakDlgElKacAlir").addClass("Gizli");
//masa.find("#BatakSiraSizdeDiv").addClass("Gizli");
}
}
}
});
return;
}
if(akmt=="MKACIS")
{
var P = bilgi[0];
var masadata = mydata.masadata[P.no];
if(!masadata)return;
dialoguyari("<b>" + P.kull + "</b> Oyuncusu Masadan ��k�� yapt�, o gelene kadar yerine <b>JOKER</b> devam edecek<br>Kaybederse puan <b>" + P.kull +"</b> dan kesilecek<br>Oyuna Devam edebilirsiniz","Uyari",null);
return;
}	
if(akmt=="MGELDI")
{
var P = bilgi[0];
var masadata = mydata.masadata[P.no];
if(!masadata)return;
dialoguyari("<b>" + P.kull + "</b> Oyuncusu Masaya geri geldi, Oyun duraklat�ld�<br>Oyuna devam edebilirsiniz.","Uyari",null);
return;
}
if(akmt=="RBOTEKLE")
{
bilgi.forEach(function(item)
{   
var masadiv = $(mydata.masalard["masa_"+item.no]);
var masalar = mydata.masalar.find(s => strInt(s.no) === strInt(item.no));	
if(!masalar)return;
var mdiv = mydata.pencere["masa"+item.no];
var byer = null;
var uyer = null;
var masavar=0;
var masadata = mydata.masadata[item.no];
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
if(byer != null)
{
var uyer = strInt(item.ind);
var byer = strInt(byer);
var myer = (uyer-byer);
if(myer<0) {myer=myer+4;}
if(mdiv){
if(myer==0)
{
mdiv.find("#MasaNickAlt").find("#MasaResimImg").attr("src",baseUrlA + "res/oyun/o_robot.png?ver="+Mtrv97);
mdiv.find("#MasaNickAlt").find("#MasaNickDiv").html(item.kull);
mdiv.find("#MasaNickAlt").find("#MasaButonBotArti").addClass("Gizli");
mdiv.find("#MasaNickAlt").find("#MasaButonBotEksi").addClass("Gizli");
mdiv.find("#MasaNickAlt").find("#MasaNickDiv").removeClass("Gizli");
mdiv.find("#MasaNickAlt").off("click");
}
if(myer==1)
{
mdiv.find("#MasaNickSag").find("#MasaResimImg").attr("src",baseUrlA + "res/oyun/o_robot.png?ver="+Mtrv97);
mdiv.find("#MasaNickSag").find("#MasaNickDiv").html(item.kull);
mdiv.find("#MasaNickSag").find("#MasaButonBotArti").addClass("Gizli");
mdiv.find("#MasaNickSag").find("#MasaButonBotEksi").addClass("Gizli");
mdiv.find("#MasaNickSag").find("#MasaNickDiv").removeClass("Gizli");
mdiv.find("#MasaNickSag").off("click");
}
if(myer==2)
{
mdiv.find("#MasaNickUst").find("#MasaResimImg").attr("src",baseUrlA + "res/oyun/o_robot.png?ver="+Mtrv97);
mdiv.find("#MasaNickUst").find("#MasaNickDiv").html(item.kull);
mdiv.find("#MasaNickUst").find("#MasaButonBotArti").addClass("Gizli");
mdiv.find("#MasaNickUst").find("#MasaButonBotEksi").addClass("Gizli");
mdiv.find("#MasaNickUst").find("#MasaNickDiv").removeClass("Gizli");
mdiv.find("#MasaNickUst").off("click");
}
if(myer==3)
{
mdiv.find("#MasaNickSol").find("#MasaResimImg").attr("src",baseUrlA + "res/oyun/o_robot.png?ver="+Mtrv97);
mdiv.find("#MasaNickSol").find("#MasaNickDiv").html(item.kull);
mdiv.find("#MasaNickSol").find("#MasaButonBotArti").addClass("Gizli");
mdiv.find("#MasaNickSol").find("#MasaButonBotEksi").addClass("Gizli");
mdiv.find("#MasaNickSol").find("#MasaNickDiv").removeClass("Gizli");
mdiv.find("#MasaNickSol").off("click");
}
}
}
if(item.ind=="0")
{
masadiv.find("#SalonMasaUstButon").addClass("Gizli");    
masadiv.find("#SalonMasaUstNick").removeClass("Gizli");    
masadiv.find("#SalonMasaUstNickID").html(item.kull);    
masadiv.find("#SalonMasaUstNick").off("click");
masadiv.find("#SalonMasaUstNickImg").attr("src",baseUrlA + "res/oyun/o_robot.png?ver="+Mtrv97);  
masalar.n1 = item.kull;
masalar.nm1 = "3";	
}
 if(item.ind=="1")
{
masadiv.find("#SalonMasaSolButon").addClass("Gizli");    
masadiv.find("#SalonMasaSolNick").removeClass("Gizli");    
masadiv.find("#SalonMasaSolNickID").html(item.kull);    
masadiv.find("#SalonMasaSolNick").off("click");
masadiv.find("#SalonMasaSolNickImg").attr("src",baseUrlA + "res/oyun/o_robot.png?ver="+Mtrv97);    
masalar.n2 = item.kull;
masalar.nm2 = "3";	
}   
if(item.ind=="2")
{
masadiv.find("#SalonMasaAltButon").addClass("Gizli");    
masadiv.find("#SalonMasaAltNick").removeClass("Gizli");    
masadiv.find("#SalonMasaAltNickID").html(item.kull); 
masadiv.find("#SalonMasaAltNick").off("click");
masadiv.find("#SalonMasaAltNickImg").attr("src",baseUrlA + "res/oyun/o_robot.png?ver="+Mtrv97);    
masalar.n3 = item.kull;
masalar.nm3 = "3";	
}    
if(item.ind=="3")
{
masadiv.find("#SalonMasaSagButon").addClass("Gizli");    
masadiv.find("#SalonMasaSagNick").removeClass("Gizli");    
masadiv.find("#SalonMasaSagNickID").html(item.kull);
masadiv.find("#SalonMasaSagNick").off("click");
masadiv.find("#SalonMasaSagNickImg").attr("src",baseUrlA + "res/oyun/o_robot.png?ver="+Mtrv97);    
masalar.n4 = item.kull;
masalar.nm4 = "3";	
}    
});
return;
}


if(akmt=="BOTEKLE")
{
bilgi.forEach(function(item)
{   
var masadiv = $(mydata.masalard["masa_"+item.no]);
var masalar = mydata.masalar.find(s => strInt(s.no) === strInt(item.no));	
if(!masalar)return;
var mdiv = mydata.pencere["masa"+item.no];
var byer = null;
var uyer = null;
var masavar=0;
var masadata = mydata.masadata[item.no];
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
if(byer != null)
{
var uyer = strInt(item.ind);
var byer = strInt(byer);
var myer = (uyer-byer);
if(myer<0) {myer=myer+4;}
if(mdiv){
if(myer==0)
{
mdiv.find("#MasaNickAlt").find("#MasaResimImg").attr("src",baseUrlA + "res/robot.svg?ver="+Mtrv97);
mdiv.find("#MasaNickAlt").find("#MasaNickDiv").html(mydata.lobidata.rbtnck);
mdiv.find("#MasaNickAlt").find("#MasaButonBotArti").addClass("Gizli");
mdiv.find("#MasaNickAlt").find("#MasaButonBotEksi").removeClass("Gizli");
mdiv.find("#MasaNickAlt").find("#MasaNickDiv").removeClass("Gizli");
mdiv.find("#MasaNickAlt").off("click");
}
if(myer==1)
{
mdiv.find("#MasaNickSag").find("#MasaResimImg").attr("src",baseUrlA + "res/robot.svg?ver="+Mtrv97);
mdiv.find("#MasaNickSag").find("#MasaNickDiv").html(mydata.lobidata.rbtnck);
mdiv.find("#MasaNickSag").find("#MasaButonBotArti").addClass("Gizli");
mdiv.find("#MasaNickSag").find("#MasaButonBotEksi").removeClass("Gizli");
mdiv.find("#MasaNickSag").find("#MasaNickDiv").removeClass("Gizli");
mdiv.find("#MasaNickSag").off("click");
}
if(myer==2)
{
mdiv.find("#MasaNickUst").find("#MasaResimImg").attr("src",baseUrlA + "res/robot.svg?ver="+Mtrv97);
mdiv.find("#MasaNickUst").find("#MasaNickDiv").html(mydata.lobidata.rbtnck);
mdiv.find("#MasaNickUst").find("#MasaButonBotArti").addClass("Gizli");
mdiv.find("#MasaNickUst").find("#MasaButonBotEksi").removeClass("Gizli");
mdiv.find("#MasaNickUst").find("#MasaNickDiv").removeClass("Gizli");
mdiv.find("#MasaNickUst").off("click");
}
if(myer==3)
{
mdiv.find("#MasaNickSol").find("#MasaResimImg").attr("src",baseUrlA + "res/robot.svg?ver="+Mtrv97);
mdiv.find("#MasaNickSol").find("#MasaNickDiv").html(mydata.lobidata.rbtnck);
mdiv.find("#MasaNickSol").find("#MasaButonBotArti").addClass("Gizli");
mdiv.find("#MasaNickSol").find("#MasaButonBotEksi").removeClass("Gizli");
mdiv.find("#MasaNickSol").find("#MasaNickDiv").removeClass("Gizli");
mdiv.find("#MasaNickSol").off("click");
}
}
}
if(item.ind=="0")
{
masadiv.find("#SalonMasaUstButon").addClass("Gizli");    
masadiv.find("#SalonMasaUstNick").removeClass("Gizli");    
masadiv.find("#SalonMasaUstNickID").html(mydata.lobidata.rbtnck);    
masadiv.find("#SalonMasaUstNick").off("click");
masadiv.find("#SalonMasaUstNickImg").attr("src",baseUrlA + "res/robot.svg?ver="+Mtrv97);  
masalar.n1 = mydata.lobidata.rbtnck;
masalar.nm1 = "2";	
}
 if(item.ind=="1")
{
masadiv.find("#SalonMasaSolButon").addClass("Gizli");    
masadiv.find("#SalonMasaSolNick").removeClass("Gizli");    
masadiv.find("#SalonMasaSolNickID").html(mydata.lobidata.rbtnck);    
masadiv.find("#SalonMasaSolNick").off("click");
masadiv.find("#SalonMasaSolNickImg").attr("src",baseUrlA + "res/robot.svg?ver="+Mtrv97);    
masalar.n2 = mydata.lobidata.rbtnck;
masalar.nm2 = "2";	
}   
if(item.ind=="2")
{
masadiv.find("#SalonMasaAltButon").addClass("Gizli");    
masadiv.find("#SalonMasaAltNick").removeClass("Gizli");    
masadiv.find("#SalonMasaAltNickID").html(mydata.lobidata.rbtnck); 
masadiv.find("#SalonMasaAltNick").off("click");
masadiv.find("#SalonMasaAltNickImg").attr("src",baseUrlA + "res/robot.svg?ver="+Mtrv97);    
masalar.n3 = mydata.lobidata.rbtnck;
masalar.nm3 = "2";	
}    
if(item.ind=="3")
{
masadiv.find("#SalonMasaSagButon").addClass("Gizli");    
masadiv.find("#SalonMasaSagNick").removeClass("Gizli");    
masadiv.find("#SalonMasaSagNickID").html(mydata.lobidata.rbtnck);
masadiv.find("#SalonMasaSagNick").off("click");
masadiv.find("#SalonMasaSagNickImg").attr("src",baseUrlA + "res/robot.svg?ver="+Mtrv97);    
masalar.n4 = mydata.lobidata.rbtnck;
masalar.nm4 = "2";	
}    
});
return;
}
if(akmt=="BOTCIKART")
{
bilgi.forEach(function(item)
{   
var masadiv = $(mydata.masalard["masa_"+item.no]);
var masalar = mydata.masalar.find(s => strInt(s.no) === strInt(item.no));	
if(!masalar)return;
var mdiv = mydata.pencere["masa"+item.no];
var byer = null;
var uyer = null;
var masavar=0;
var masadata = mydata.masadata[item.no];
if("undefined" !== typeof masadata && null != masadata) byer = masadata.yer,masavar=1;
if(mdiv && byer != null)
{
var uyer = strInt(item.ind);
var byer = strInt(byer);
var myer = (uyer-byer);
if(myer<0) {myer=myer+4;}
if(myer==0)
{
mdiv.find("#MasaNickAlt").find("#MasaResimImg").attr("src",baseUrlA + "res/avatarsaydam.png?ver="+Mtrv97+"");
mdiv.find("#MasaNickAlt").find("#MasaNickDiv").empty();
mdiv.find("#MasaNickAlt").find("#MasaButonBotArti").removeClass("Gizli");
mdiv.find("#MasaNickAlt").find("#MasaButonBotEksi").addClass("Gizli");
mdiv.find("#MasaNickAlt").find("#MasaNickDiv").addClass("Gizli");
mdiv.find("#MasaNickAlt").off("click");
}
if(myer==1)
{
mdiv.find("#MasaNickSag").find("#MasaResimImg").attr("src",baseUrlA + "res/avatarsaydam.png?ver="+Mtrv97+"");
mdiv.find("#MasaNickSag").find("#MasaNickDiv").empty();
mdiv.find("#MasaNickSag").find("#MasaButonBotArti").removeClass("Gizli");
mdiv.find("#MasaNickSag").find("#MasaButonBotEksi").addClass("Gizli");
mdiv.find("#MasaNickSag").find("#MasaNickDiv").addClass("Gizli");
mdiv.find("#MasaNickSag").off("click");

}
if(myer==2)
{
mdiv.find("#MasaNickUst").find("#MasaResimImg").attr("src",baseUrlA + "res/avatarsaydam.png?ver="+Mtrv97+"");
mdiv.find("#MasaNickUst").find("#MasaNickDiv").empty();
mdiv.find("#MasaNickUst").find("#MasaButonBotArti").removeClass("Gizli");
mdiv.find("#MasaNickUst").find("#MasaButonBotEksi").addClass("Gizli");
mdiv.find("#MasaNickUst").find("#MasaNickDiv").addClass("Gizli");
mdiv.find("#MasaNickUst").off("click");
}
if(myer==3)
{
mdiv.find("#MasaNickSol").find("#MasaResimImg").attr("src",baseUrlA + "res/avatarsaydam.png?ver="+Mtrv97+"");
mdiv.find("#MasaNickSol").find("#MasaNickDiv").empty();
mdiv.find("#MasaNickSol").find("#MasaButonBotArti").removeClass("Gizli");
mdiv.find("#MasaNickSol").find("#MasaButonBotEksi").addClass("Gizli");
mdiv.find("#MasaNickSol").find("#MasaNickDiv").addClass("Gizli");
mdiv.find("#MasaNickSol").off("click");
}
}
if(item.ind=="0")
{
masadiv.find("#SalonMasaUstButon").removeClass("Gizli");    
masadiv.find("#SalonMasaUstNick").addClass("Gizli");    
masadiv.find("#SalonMasaUstNickID").html(""); 
masadiv.find("#SalonMasaUstNick").off("click");
masadiv.find("#SalonMasaUstNickImg").attr("src","");    
masalar.n1 = "?";
masalar.nm1 = "0";	
}
 if(item.ind=="1")
{
masadiv.find("#SalonMasaSolButon").removeClass("Gizli");    
masadiv.find("#SalonMasaSolNick").addClass("Gizli");    
masadiv.find("#SalonMasaSolNickID").html(""); 
masadiv.find("#SalonMasaSolNick").off("click");
masadiv.find("#SalonMasaSolNickImg").attr("src","");
masalar.n2 = "?";
masalar.nm2 = "0";	
}   
if(item.ind=="2")
{
masadiv.find("#SalonMasaAltButon").removeClass("Gizli");    
masadiv.find("#SalonMasaAltNick").addClass("Gizli");    
masadiv.find("#SalonMasaAltNickID").html("");
masadiv.find("#SalonMasaAltNick").off("click");
masadiv.find("#SalonMasaAltNickImg").attr("src","");    
masalar.n3 = "?";
masalar.nm3 = "0";	
}    
if(item.ind=="3")
{
masadiv.find("#SalonMasaSagButon").removeClass("Gizli");    
masadiv.find("#SalonMasaSagNick").addClass("Gizli");    
masadiv.find("#SalonMasaSagNickID").html("");
masadiv.find("#SalonMasaSagNick").off("click");
masadiv.find("#SalonMasaSagNickImg").attr("src","");    
masalar.n4 = "?";
masalar.nm4 = "0";	
}    
});
return;
}
if(akmt=="MASAOLUSTUR")
{
bilgi.forEach(function(item)
{
masayukle(item,1);
});
}
if(akmt=="MASAIZLEOLUSTUR")
{
bilgi.forEach(function(item)
{
masayukle(item,0);
});
}
if(akmt=="IZLCIKART")
{
bilgi.forEach(function(item)
{
var bmasa = null;
if("undefined" !== typeof mydata.masadata[item.no]) bmasa = mydata.masadata[item.no];
if(bmasa==null)return;
$(bmasa.userdiv[item.kull]).remove();
var html = '<div class="RenkKullMasayaGirisYapti Yazilar OrtaFont"><span id="msgID" class="RenkMasaNickAyrildi yaziic">*** '+item.kull+' izleyicisi masadan ayr�ld�.</span></div>';
$(mydata.pencere["masa"+item.no]).find("#MasaYaziTahtasi").append(html);
masascrl(item.no);
if(!$(mydata.tablar["masa"+item.no]).hasClass("tabAktif"))
{
$(mydata.tablar["masa"+item.no]).addClass("tabSiradanVeri");
}
});
}
if(akmt=="MASAKAPATMSGIZL")
{
bilgi.forEach(function(item)
{
try{
var mdiv = mydata.pencere["masa"+item.no];
var tabdiv = mydata.tablar["masa"+item.no];
if(tabdiv.hasClass("tabAktif"))mydata.tablar["lobi0"].trigger("click");
$(mdiv).remove();
$(tabdiv).remove();
}
catch(e){}
});
}
if(akmt=="MASAIZLGRS")
{
bilgi.forEach(function(item)
{
var bmasa = null;
if("undefined" !== typeof mydata.masadata[item.no]) bmasa = mydata.masadata[item.no];
if(bmasa==null)return;
var mdiv = mydata.pencere["masa"+item.no];
if(!mdiv)return;
var udiv = $(mydata.usersd[item.kull]);
var mudiv = udiv.clone();
mudiv.find("#SalonNickListeMasaDiv").addClass("Gizli");
mudiv.find("#SalonNickListeMasaStr").addClass("Gizli");
mudiv.find("#SalonNickListeOnlDurum").remove();
mudiv.removeClass("SeciliNick");
var doubleClicked = false;
var masauser = bmasa.users;
masauser = masauser.filter(function(){s.kull!=item.kull});
mudiv.find("#SalonNickListeIzleImg").removeClass("Gizli");
mudiv.find("#SalonNickListeIzleImg").attr("src",baseUrlA + "res/oyun/icon_izle.png?ver="+Mtrv97+"");
bmasa.userdiv[item.kull] = mudiv;
var doubleClicked = false;
mudiv.off("click");
mudiv.on("click",function(){
$(".SalonNickListeAnaSec").removeClass("SeciliNick");
	$(this).addClass("SeciliNick");    
if (doubleClicked) {
ozelac($(this).find("#SalonNickListeNickDiv").text(),1);	
}
doubleClicked = true;
        setTimeout(() => {
            doubleClicked = false;
        }, 800);
})
var Lpress ='';
mudiv.on("touchstart", function(e) {
var M = this;
Lpress = setTimeout(function(){
$(M).trigger("contextmenu");
var clientX = e.originalEvent.touches[0].clientX;
var clientY = e.originalEvent.touches[0].clientY;
SwMenu(clientX,clientY);	

},500);
});
mudiv.on("touchend touchmove",function()
{
if(Lpress!=null){clearTimeout(Lpress);Lpress=null;};
});
mdiv.find("#MasaNickler").append(mudiv);
var html = '<div class="RenkKullMasayaGirisYapti Yazilar OrtaFont"><span id="msgID" class="YazilarNckGirisi yaziic">*** <span id="nickID">'+item.kull+'</span> izleyicisi masaya giri� yapt�.</span></div>';
mdiv.find("#MasaYaziTahtasi").append(html);
masascrl(item.no);
if(!$(mydata.tablar["masa"+item.no]).hasClass("tabAktif"))
{
$(mydata.tablar["masa"+item.no]).addClass("tabSiradanVeri");
}
});
}
if(akmt=="MASANICKGRS")
{
bilgi.forEach(function(item)
{
var bmasa = null;
if("undefined" !== typeof mydata.masadata[item.no]) bmasa = mydata.masadata[item.no];
if(!bmasa)return;
if("undefined" !== typeof bmasa.userdiv[item.kull])return;
var avatar = '';
if(item.nm != "0")
{
  
var muser = mydata.users.find(s => s.kull === item.kull);
if(muser)avatar = muser.avtr;
if(item.nm=="1"){
var udiv = $(mydata.usersd[item.kull]);
}
if(item.nm=="2")
{
avatar = "res/robot.svg?ver="+Mtrv97;	
}
if(item.nm=="3")
{
avatar = baseUrlA + "res/oyun/o_robot.png?ver="+Mtrv97;	
}
var mdiv = mydata.pencere["masa"+item.no];
if(!mdiv)return;
if("undefined" != typeof bmasa)
{
if(item.nm=="1" && bmasa.girdi==1)	
{
var html = '<div class="RenkKullMasayaGirisYapti Yazilar OrtaFont"><span id="msgID" class="YazilarNckGirisi yaziic">*** <span id="nickID">'+item.kull+'</span> masaya giri� yapt�.</span></div>';
mdiv.find("#MasaYaziTahtasi").append(html);
masascrl(item.no);
if(!$(mydata.tablar["masa"+item.no]).hasClass("tabAktif"))
{
$(mydata.tablar["masa"+item.no]).addClass("tabSiradanVeri");
}
}
}
var uyer = strInt(item.yer);
var byer = strInt(bmasa.yer);
var myer = (uyer-byer);
if(myer<0) {myer=myer+4;}
if(myer==0)
{
mdiv.find("#MasaNickAlt").find("#MasaResimImg").attr("src",avatar);
mdiv.find("#MasaNickAlt").find("#MasaNickDiv").html(item.kull);
mdiv.find("#MasaNickAlt").find("#MasaButonBotArti").addClass("Gizli");
mdiv.find("#MasaNickAlt").find("#MasaNickDiv").removeClass("Gizli");
if(item.nm=="2")mdiv.find("#MasaNickAlt").find("#MasaButonBotEksi").removeClass("Gizli");
mdiv.find("#MasaNickAlt").off("click");
mdiv.find("#MasaNickAlt").on("click",function(){ozelac(item.kull,1)});
}
if(myer==1)
{
mdiv.find("#MasaNickSag").find("#MasaResimImg").attr("src",avatar);
mdiv.find("#MasaNickSag").find("#MasaNickDiv").html(item.kull);
mdiv.find("#MasaNickSag").find("#MasaButonBotArti").addClass("Gizli");
mdiv.find("#MasaNickSag").find("#MasaNickDiv").removeClass("Gizli");
if(item.nm=="2")mdiv.find("#MasaNickSag").find("#MasaButonBotEksi").removeClass("Gizli");
mdiv.find("#MasaNickSag").off("click");
mdiv.find("#MasaNickSag").on("click",function(){ozelac(item.kull,1)});
}
if(myer==2)
{
mdiv.find("#MasaNickUst").find("#MasaResimImg").attr("src",avatar);
mdiv.find("#MasaNickUst").find("#MasaNickDiv").html(item.kull);
mdiv.find("#MasaNickUst").find("#MasaButonBotArti").addClass("Gizli");
mdiv.find("#MasaNickUst").find("#MasaNickDiv").removeClass("Gizli");
if(item.nm=="2")mdiv.find("#MasaNickUst").find("#MasaButonBotEksi").removeClass("Gizli");
mdiv.find("#MasaNickUst").off("click");
}
if(myer==3)
{
mdiv.find("#MasaNickSol").find("#MasaResimImg").attr("src",avatar);
mdiv.find("#MasaNickSol").find("#MasaNickDiv").html(item.kull);
mdiv.find("#MasaNickSol").find("#MasaButonBotArti").addClass("Gizli");
mdiv.find("#MasaNickSol").find("#MasaNickDiv").removeClass("Gizli");
if(item.nm=="2")mdiv.find("#MasaNickSol").find("#MasaButonBotEksi").removeClass("Gizli");
mdiv.find("#MasaNickSol").off("click");
}
if(item.nm=="1")
{
var mudiv = udiv.clone();
mudiv.find("#SalonNickListeMasaDiv").addClass("Gizli");
mudiv.find("#SalonNickListeMasaStr").addClass("Gizli");
mudiv.find("#SalonNickListeOnlDurum").remove();
mudiv.removeClass("SeciliNick");
var doubleClicked = false;
mudiv.off("click");
var masauser = bmasa.users;
masauser = masauser.filter(function(){s.kull!=item.kull});
masauser.push(P);
bmasa.userdiv[item.kull] = mudiv;
var doubleClicked = false;
mudiv.on("click",function(){
$(".SalonNickListeAnaSec").removeClass("SeciliNick");
	$(this).addClass("SeciliNick");    
if (doubleClicked) {
ozelac(item.kull,1);		
console.log(this);
}
doubleClicked = true;
        setTimeout(() => {
            doubleClicked = false;
        }, 800);
})
var Lpress ='';
mudiv.on("touchstart", function(e) {
var M = this;
Lpress = setTimeout(function(){
$(M).trigger("contextmenu");
var clientX = e.originalEvent.touches[0].clientX;
var clientY = e.originalEvent.touches[0].clientY;
SwMenu(clientX,clientY);	
},500);
});
mudiv.on("touchend touchmove",function()
{
if(Lpress!=null){clearTimeout(Lpress);Lpress=null;};
});
mdiv.find("#MasaNickler").append(mudiv);
}
var masalar = mydata.masalar.find(s => strInt(s.no) === strInt(item.no));
if(masalar)
{
masalar["n"+(strInt(item.yer)+1)] = item.kull;
masalar["nm"+(strInt(item.yer)+1)] = item.nm;
}
}
bmasa.girdi =1;
});

return;
}
if(akmt=="MASAOPU")
{
bilgi.forEach(function(item)
{
var bmasam = null;
var bmasa = null;
if("undefined" !== typeof mydata.masadata[item.no]) bmasa = mydata.masadata[item.no];
if(bmasa==null)return;
var mdiv = mydata.pencere["masa"+item.no];
if(!mdiv)return;
var buser = bmasa.userdiv[item.nick];
mdiv.find("div.SalonNickListeAnaSec").find("#SalonNickListeIconOpImg").addClass("Gizli");
mdiv.find("div.SalonNickListeAnaSec").find("#SalonNickListeIconImg").removeClass("Gizli");
if(item.nick == mydata.kull)
{
mdiv.find("#YaziStr").html("");
var basbuton = '';
var dhtml = '<div style="height:100%">';
dhtml+= '<span  class="MasaButonOynanmiyor butonSalonUstPanel butonKirmizi butonIcon" style="line-height: 200%;background-color:red;color:white;">&nbsp;&nbsp;&nbsp;&nbsp;Oyunu Ba�lat&nbsp;&nbsp;&nbsp;&nbsp; </span>';
dhtml+= '<span  class="DavetEt butonSalonUstPanel butonYesil butonIcon" style="line-height: 200%;background-color:red;color:white;">&nbsp;Oyuncu Davet Et&nbsp;</span>';
dhtml+= '</div>';
mdiv.find("#YaziStr").html(dhtml);
var dhtml = '<div style="display: inline-block;">';
dhtml+= '<span  class="MasaAyar butonSalonUstPanel butonMavi butonIcon" style="line-height: 200%;background-color:red;color:white;">&nbsp;Masa Ayarlar�&nbsp;</span>';
dhtml+='</div>';
mdiv.find("#YaziStr2").html(dhtml);
mdiv.find("#OkeyIstakaYaziStr").removeClass("Gizli");
}
else
{
mdiv.find("#YaziStr2").html("");
mdiv.find("#OkeyIstakaYaziStr").addClass("Gizli");	
}
mdiv.find(".MasaButonOynanmiyor").off("click");
mdiv.find("#MasaOkeyButonDavet, .DavetEt").off("click");
mdiv.find(".MasaAyar").off("click");
mdiv.find(".MasaButonOynanmiyor").on("click",function(){
var masa = mydata.masalar.find(s => strInt(s.no) === strInt(item.no));
if(!masa)return;
var rsay = 0;
var osay =0;
var bosay =0;
for(i=1;i<5;i++)
{
if(masa["nm"+i] == "0")bosay++;
if(masa["nm"+i] == "1" || masa["nm"+i] == "3")osay++;
if(masa["nm"+i] == "2")rsay++; 	
}
var gdata = { "proto": skomuter , "veri": [{"prm":"OKEY"},{"prm":"BASLAT"},{"prm":item.no},{"prm":"0"}]};
if(osay<2){
if((mydata.lobidata.jo!= "0" && masa.otipi=="OKY") || (mydata.lobidata.jb!= "0" && masa.otipi=="BTK")){
dialogonay("Hen�z Rakip oyuncu yok, Jokere kar�� oynamak ister misiniz?","Onay",function(){ws.send(jsy(gdata))});
}
else
{
dialoguyari("Masa Ba�latmak i�in iki ki�i gerekli","Hata",null);return;	
}
}
else if(bosay>0){dialogonay("Bo� yerlere bot ekleyerek oyun ba�lat�ls�n m�?","Onay",function(){ws.send(jsy(gdata))});}
else{ws.send(jsy(gdata));}
});
mdiv.find("#MasaOkeyButonDavet, .DavetEt").on("click",function(){
    var masaNo = item.no;
    var dnikes = (mydata.users || []).filter(function(s){
        return String(s.masa) === '-' && s.kull !== mydata.kull;
    });
    if (!dnikes.length) {
        dialoguyari("Davete uygun bo�ta �ye bulunamad�.","Bilgi",null);
        return;
    }
    var modal = $("#modalMasaDavet");
    modal.data('masa-no',masaNo).addClass('show');
    modal.find('#DlgButonIptal, #DlgButonKapat').off('click').on('click',function(){modal.removeClass('show');});
    var liste = modal.find('#DavetNickler').empty();
    dnikes.forEach(function(di){
        var dniks = di.kull;
        var kaynak = mydata.usersd && mydata.usersd[dniks];
        if (!kaynak) return;
        var elem = $(kaynak).clone();
        elem.attr('data-davet-nick',dniks).removeClass('SeciliNick');
        elem.find('#SalonNickListeMasaDiv, #SalonNickListeMasaStr, #SalonNickListeRozetDiv').remove();
        elem.off('click').on('click',function(){
            liste.find('.SeciliNick').removeClass('SeciliNick');
            $(this).addClass('SeciliNick');
        });
        liste.append(elem);
    });
    liste.find('.SalonNickListeTekil:first').addClass('SeciliNick');
    if (!liste.find('.SalonNickListeTekil').length) {
        modal.removeClass('show');
        dialoguyari('Davet edilecek �ye listesi bo�.','Bilgi',null);
        return;
    }
    modal.find('#DlgButonTamam').off('click').on('click',function(){
        var secili = liste.find('.SeciliNick:first');
        var dvnick = secili.attr('data-davet-nick') || '';
        if (!dvnick) {
            dialoguyari('L�tfen davet edilecek kullan�c�y� se�in.','Uyar�',null);
            return;
        }
        ws.send(jsy({proto:skomuter,veri:[
            {prm:'MASA'},{prm:'DAVET'},{prm:masaNo},{prm:dvnick}
        ]}));
        // Liste yaln�zca sunucu DAVETSONUC(ok=1) g�nderince g�ncellenir.
    });
});
mdiv.find(".MasaAyar, #MasaOkeyButonAyar").on("click",function(){

if("undefined" !== typeof mydata.masadata[item.no] && null !== mydata.masadata[item.no])
{
var masa = mydata.masadata[item.no];
if(masa.drm=="1")
{
dialoguyari("Oyun oynan�rken ayar de�i�tirilemez.","hata",null);	
return;	
}
if(masaTipi(masa) == "BTK")
{
$("#modalBatakMasaAyar").addClass("show");
let mpuans = mydata.masapuanlari.filter(s => s.otipi == 'BTK');
for(ia=0;ia<mpuans.length;ia++)
{
if(mpuans[ia].puan==masa.puan){
$("#modalBatakMasaAyar").find("#DlgBatakSlctAyarKacEl").val(ia);
break}	
}
$("#modalBatakMasaAyar").find("#DlgBatakSlctAyarBatakTipi").val(masa.mtipi);
batakEsSecenek57($("#modalBatakMasaAyar"),"DlgOkeyInpAyarEsli","#DlgBatakInpAyarSohbetAcik",Number(masa.es)===1);
masa.es == 1 ? $("#modalBatakMasaAyar").find("#DlgOkeyInpAyarEsli").prop("checked",true) : $("#modalBatakMasaAyar").find("#DlgOkeyInpAyarEsli").prop("checked",false);
masa.shbt == 1 ? $("#modalBatakMasaAyar").find("#DlgBatakInpAyarSohbetAcik").prop("checked",true) : $("#modalBatakMasaAyar").find("#DlgBatakInpAyarSohbetAcik").prop("checked",false);
masa.izlyc == 1 ? $("#modalBatakMasaAyar").find("#DlgBatakInpAyarIzlAcik").prop("checked",true) : $("#modalBatakMasaAyar").find("#DlgBatakInpAyarIzlAcik").prop("checked",false);
masa.om == 1 ? $("#DlgBatakInpAyarOzelMasa").find("#DlgBatakInpAyarOzelMasa").prop("checked",true) : $("#modalBatakMasaAyar").find("#DlgBatakInpAyarOzelMasa").prop("checked",false);


$("#modalBatakMasaAyar").find("#DlgOkeySlctDuello").val(masa.due);
$("#modalBatakMasaAyar").find("#DlgButonKapat, #DlgButonIptal").off("click");
$("#modalBatakMasaAyar").find("#DlgButonKapat, #DlgButonIptal").on("click",function(){$("#modalBatakMasaAyar").removeClass("show");});
if(masa.sf==1)
{
$("#modalBatakMasaAyar").find("#DlgButonSifreBelirle").addClass("Gizli");
$("#modalBatakMasaAyar").find("#DlgButonSifreDegistir").removeClass("Gizli");
$("#modalBatakMasaAyar").find("#DlgButonSifreKaldir").removeClass("Gizli");
}
else
{
$("#modalBatakMasaAyar").find("#DlgButonSifreBelirle").removeClass("Gizli");
$("#modalBatakMasaAyar").find("#DlgButonSifreDegistir").addClass("Gizli");
$("#modalBatakMasaAyar").find("#DlgButonSifreKaldir").addClass("Gizli");
}


$("#modalBatakMasaAyar").find("#DlgButonSifreBelirle").off("click");
$("#modalBatakMasaAyar").find("#DlgButonSifreBelirle").on("click",function(){
if(mydata.lobidata.prem=="0" &&	mydata.lobidata.yetkis=="0")
{
dialoguyari("Masa �ifrelemek i�in Gold yada Yetkili olman�z Gerekiyor","Hata",null);	
return false;	
}
dialoginput("Masay� �ifrele","�ifre",function(varible){
if(varible.length<4)
{
dialoguyari("Masa �ifresi en az 4 karakter olmal�","hata",null);	
return false;	
}
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"MASASIFRELE"},{"prm":item.no},{"prm":varible}]};
ws.send(jsy(gdata));
$("#modalInput").find("#DlgButonKapat").trigger("click");  
$("#modalBatakMasaAyar").removeClass("show");	
});
});
$("#modalBatakMasaAyar").find("#DlgButonSifreDegistir").off("click");
$("#modalBatakMasaAyar").find("#DlgButonSifreDegistir").on("click",function(){
if(mydata.lobidata.prem=="0" &&	mydata.lobidata.yetkis=="0")
{
dialoguyari("Masa �ifrelemek i�in Gold yada Yetkili olman�z Gerekiyor","hata");	
return false;	
}
dialoginput("�ifreyi De�i�tir","Yeni �ifre",function(varible){
if(varible.length<4)
{
dialoguyari("Masa �ifresi en az 4 karakter olmal�","hata");	
return false;	
}
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"MASASIFREDEGIS"},{"prm":item.no},{"prm":varible}]};
ws.send(jsy(gdata));  
$("#modalInput").find("#DlgButonKapat").trigger("click");	
$("#modalBatakMasaAyar").removeClass("show");	
})
});
$("#modalBatakMasaAyar").find("#DlgButonSifreKaldir").off("click");
$("#modalBatakMasaAyar").find("#DlgButonSifreKaldir").on("click",function(){
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"MASASIFREKALDIR"},{"prm":item.no}]};
ws.send(jsy(gdata)); 
$("#modalBatakMasaAyar").removeClass("show"); 
});
$("#modalBatakMasaAyar").find("#DlgBatakInpAyarOzelMasa").off("change");
$("#modalBatakMasaAyar").find("#DlgBatakInpAyarOzelMasa").on("change",function(){
if(mydata.lobidata.prem=="0" &&	mydata.lobidata.yetkis=="0")
{
dialoguyari("Bu �zelli�i sadece Gold yada Yetkili kullanabilir","hata");	
$(this).prop("checked",false);	
return false;
}	
});
$("#modalBatakMasaAyar").find("#DlgButonTamam").off("click");
$("#modalBatakMasaAyar").find("#DlgButonTamam").on("click",function(){
var puan = $("#modalBatakMasaAyar").find("#DlgBatakSlctAyarKacEl").val();
var es = $("#modalBatakMasaAyar").find("#DlgOkeyInpAyarEsli").prop("checked")?"1":"0";
var shbt = "0";
if($("#modalBatakMasaAyar").find("#DlgBatakInpAyarSohbetAcik").prop("checked"))shbt="1";
var izlyc = "0";
if($("#modalBatakMasaAyar").find("#DlgBatakInpAyarIzlAcik").prop("checked"))izlyc="1";
var ozelM = "0";
var mtipi = $("#modalBatakMasaAyar").find("#DlgBatakSlctAyarBatakTipi").val();
if($("#modalBatakMasaAyar").find("#DlgBatakInpAyarOzelMasa").prop("checked"))ozelM="1";
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"OKEY"},{"prm":"MASAAYAR"},{"prm":item.no},{"prm":puan},{"prm":es},{"prm":mtipi},{"prm":shbt},{"prm":izlyc},{"prm":ozelM}]}));    
$("#modalBatakMasaAyar").removeClass("show");
});

return; 	
}


$("#modalOkeyMasaAyar").addClass("show");
$("#modalOkeyMasaAyar").find("#DlgOkeySlctDuello").val(masa.due);
let mpuans = mydata.masapuanlari.filter(s => s.otipi == 'OKY');
for(ia=0;ia<mpuans.length;ia++)
{
if(mpuans[ia].puan==masa.puan){
$("#modalOkeyMasaAyar").find("#DlgOkeySlctAyarKacEl").val(ia);
break}	
}
masa.gost == 1 ? $("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarGost").prop("checked",true) : $("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarGost").prop("checked",false);
masa.es == 1 ? $("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarEsli").prop("checked",true) : $("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarEsli").prop("checked",false);
masa.shbt == 1 ? $("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarSohbetAcik").prop("checked",true) : $("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarSohbetAcik").prop("checked",false);
masa.renk == 1 ? $("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarRenkli").prop("checked",true) : $("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarRenkli").prop("checked",false);
masa.izlyc == 1 ? $("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarIzlAcik").prop("checked",true) : $("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarIzlAcik").prop("checked",false);
masa.om == 1 ? $("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarOzelMasa").prop("checked",true) : $("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarOzelMasa").prop("checked",false);
if(masa.sf==1)
{
$("#modalOkeyMasaAyar").find("#DlgButonSifreBelirle").addClass("Gizli");
$("#modalOkeyMasaAyar").find("#DlgButonSifreDegistir").removeClass("Gizli");
$("#modalOkeyMasaAyar").find("#DlgButonSifreKaldir").removeClass("Gizli");
}
else
{
$("#modalOkeyMasaAyar").find("#DlgButonSifreBelirle").removeClass("Gizli");
$("#modalOkeyMasaAyar").find("#DlgButonSifreDegistir").addClass("Gizli");
$("#modalOkeyMasaAyar").find("#DlgButonSifreKaldir").addClass("Gizli");
}
}
$("#modalOkeyMasaAyar").find("#DlgButonSifreBelirle").off("click");
$("#modalOkeyMasaAyar").find("#DlgButonSifreBelirle").on("click",function(){
if(mydata.lobidata.prem=="0" &&	mydata.lobidata.yetkis=="0")
{
dialoguyari("Masa �ifrelemek i�in Gold yada Yetkili olman�z Gerekiyor","Hata",null);	
return false;	
}
dialoginput("Masay� �ifrele","�ifre",function(varible){
if(varible.length<4)
{
dialoguyari("Masa �ifresi en az 4 karakter olmal�","hata",null);	
return false;	
}
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"MASASIFRELE"},{"prm":item.no},{"prm":varible}]};
ws.send(jsy(gdata));
$("#modalInput").find("#DlgButonKapat").trigger("click");  
$("#modalOkeyMasaAyar").removeClass("show");	
});
});
$("#modalOkeyMasaAyar").find("#DlgButonSifreDegistir").off("click");
$("#modalOkeyMasaAyar").find("#DlgButonSifreDegistir").on("click",function(){
if(mydata.lobidata.prem=="0" &&	mydata.lobidata.yetkis=="0")
{
dialoguyari("Masa �ifrelemek i�in Gold yada Yetkili olman�z Gerekiyor","hata");	
return false;	
}
dialoginput("�ifreyi De�i�tir","Yeni �ifre",function(varible){
if(varible.length<4)
{
dialoguyari("Masa �ifresi en az 4 karakter olmal�","hata");	
return false;	
}
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"MASASIFREDEGIS"},{"prm":item.no},{"prm":varible}]};
ws.send(jsy(gdata));  
$("#modalInput").find("#DlgButonKapat").trigger("click");	
$("#modalOkeyMasaAyar").removeClass("show");	
})
});
$("#modalOkeyMasaAyar").find("#DlgButonSifreKaldir").off("click");
$("#modalOkeyMasaAyar").find("#DlgButonSifreKaldir").on("click",function(){
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"MASASIFREKALDIR"},{"prm":item.no}]};
ws.send(jsy(gdata)); 
$("#modalOkeyMasaAyar").removeClass("show"); 
});
$("#modalOkeyMasaAyar").find("#DlgButonKapat, #DlgButonIptal").off("click");
$("#modalOkeyMasaAyar").find("#DlgButonKapat, #DlgButonIptal").on("click",function(){$("#modalOkeyMasaAyar").removeClass("show");});
$("#modalOkeyMasaAyar").find("#DlgButonTamam").off("click");
$("#modalOkeyMasaAyar").find("#DlgButonTamam").on("click",function(){
console.log("masaayar11");	
var puan = $("#modalOkeyMasaAyar").find("#DlgOkeySlctAyarKacEl").val();
var es = "0";
if($("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarEsli").prop("checked"))es="1";
var renk = "0";
if($("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarRenkli").prop("checked"))renk="1";
var gost = "0";
if($("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarGost").prop("checked"))gost="1";
var shbt = "0";
if($("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarSohbetAcik").prop("checked"))shbt="1";
var izlyc = "0";
if($("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarIzlAcik").prop("checked"))izlyc="1";
var ozelM = "0";
if($("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarOzelMasa").prop("checked"))ozelM="1";
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"OKEY"},{"prm":"MASAAYAR"},{"prm":item.no},{"prm":puan},{"prm":es},{"prm":renk},{"prm":gost},{"prm":shbt},{"prm":izlyc},{"prm":ozelM}]}));    
$("#modalOkeyMasaAyar").removeClass("show");
});	
});
$("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarOzelMasa").off("change");
$("#modalOkeyMasaAyar").find("#DlgOkeyInpAyarOzelMasa").on("change",function(){
if(mydata.lobidata.prem=="0" &&	mydata.lobidata.yetkis=="0")
{
dialoguyari("Bu �zelli�i sadece Gold yada Yetkili kullanabilir","hata");	
$(this).prop("checked",false);	
return false;
}	
});
buser.find("#SalonNickListeIconOpImg").removeClass("Gizli");
buser.find("#SalonNickListeIconImg").addClass("Gizli");
bmasa.op = item.nick;
$(buser).prependTo(mdiv.find("#MasaNickler"));
});
return;
}
}
function userekle(gelen) {
    var userdiv = document.getElementById("IskeletSalonNickListe").cloneNode(true);
    userdiv.classList.remove("Gizli");
    userdiv.removeAttribute("id");
    userdiv.querySelector("#SalonNickListeNickDiv").textContent = gelen.kull;
    userdiv.querySelector("#SalonNickListeNickStr").innerHTML = nduzelt(gelen.kull);
    if (mydata.frendlist.some(function(s) { return s.kim == gelen.kull; })) {
        userdiv.classList.add("mfrend");
    }
    var finalAvatarUrl = "";
    var versionQuery = "?ver=" + Mtrv97;
    if (gelen.avtr && gelen.avtr !== "0") {
        if (!gelen.avtr.includes('http')) {
            gelen.avtr = baseUrl + gelen.avtr;
            if (gelen.avtr.includes('upload/')) gelen.avtr = gelen.avtr.replace(".png", "_t.png");
        }
        finalAvatarUrl = gelen.avtr;
    } else {
        switch (gelen.cins) {
            case "1": finalAvatarUrl = baseUrlA + "res/avatarerkek.png" + versionQuery; break;
            case "2": finalAvatarUrl = baseUrlA + "res/avatarbayan.png" + versionQuery; break;
            default: finalAvatarUrl = baseUrlA + "res/avatardef.png" + versionQuery; break;
        }
        gelen.avtr = finalAvatarUrl;
    }

    var targetImgDiv = userdiv.querySelector("#SalonNickListeImg");
    targetImgDiv.style.backgroundImage = "url(" + finalAvatarUrl + ")";
    targetImgDiv.style.backgroundSize = '100% 100%';
    targetImgDiv.style.backgroundRepeat = 'no-repeat';

    if (gelen.cins == "1") userdiv.classList.add("CinsiyetErkek");
    if (gelen.cins == "2") userdiv.classList.add("CinsiyetBayan");

    userdiv.querySelector("#SalonNickListeSusImg").classList.add("Gizli");
    if (gelen.susmus == "1" && mydata.lobidata.yetkis > 1) {
        userdiv.querySelector("#SalonNickListeSusImg").classList.remove("Gizli");
    }

    var ikon = "ikull";
    var ikonop = "ikullop";
    if (gelen.prem != "0") { ikon = "iprem0" + gelen.prem; ikonop = "ipremop0" + gelen.prem; }
    if (gelen.yetki != "0") { ikon = "iyetki0" + gelen.yetki; ikonop = "iyetkiop0" + gelen.yetki; }
    if (gelen.nrnk != "" && gelen.nrnk != "0") {
        userdiv.querySelector("#SalonNickListeNickStr").classList.add("NickRenk" + gelen.nrnk);
    } else {
        if (strInt(gelen.yetki) > 0) {
            var pd = mydata.adminduzeyleri.find(function(s) { return strInt(s.duzey) == strInt(gelen.yetki); });
            if (pd) userdiv.querySelector("#SalonNickListeNickStr").classList.add(pd.grn);
        } else if (strInt(gelen.prem) > 0) {
            var pd = mydata.premduzeyleri.find(function(s) { return strInt(s.duzey) == strInt(gelen.prem); });
            if (pd) userdiv.querySelector("#SalonNickListeNickStr").classList.add(pd.grn);
        }
    }

    userdiv.querySelector("#SalonNickListeIconImg").setAttribute("src", baseUrlA + "res/oyun/" + ikon + ".png?ver=" + Mtrv97);
    userdiv.querySelector("#SalonNickListeIconOpImg").setAttribute("src", baseUrlA + "res/oyun/" + ikonop + ".png?ver=" + Mtrv97);

    var platf = "PC.svg";
    if (gelen.tip != "0") platf = "Telefon.svg";
    if (gelen.tip == "5") platf = "App.png";
if("undefined" === typeof gelen.mno)gelen.mno = gelen.masa;
    var platImg = userdiv.querySelector("#SalonNickListePlatImg");
    platImg.setAttribute("src", baseUrlA + "res/oyun/" + platf + "?ver=" + Mtrv97);
    if (String(gelen.tip) === "5") {
        platImg.setAttribute("title", "Uygulamadan Girdi");
        platImg.setAttribute("alt", "Uygulama");
    }
    userdiv.querySelector("#SalonNickListePuanStr").textContent = gelen.puan;
    userdiv.querySelector("#SalonNickListeMasaImg").setAttribute("src", baseUrlA + "res/oyun/icon_masa.png?ver=" + Mtrv97);
    userdiv.querySelector("#SalonNickListeSusImg").setAttribute("src", baseUrlA + "res/oyun/icon_susmus.png?ver=" + Mtrv97);
    userdiv.querySelector("#SalonNickListeMasaStr").textContent = gelen.mno;

    if (gelen.d == "1") { userdiv.querySelector("#SalonNickListeOnlDurum").classList.add("LbDrmMsg"); }
    else if (gelen.d == "2") { userdiv.querySelector("#SalonNickListeOnlDurum").classList.add("LbDrmUzk"); }
 userdiv.onclick = function(f) {
        $(".SalonNickListeAnaSec").removeClass("SeciliNick");
        this.classList.add("SeciliNick");
    };
    userdiv.ondblclick = function(f) {
        ozelac(gelen.kull, 1);
    };

    var Lpress = '';
    userdiv.ontouchstart = function(e) {
        var M = this;
        var clientX = e.touches[0].clientX;
        var clientY = e.touches[0].clientY;
        Lpress = setTimeout(function() {
            $(M).trigger("contextmenu");
            SwMenu(clientX, clientY);
        }, 500);
    };
    userdiv.ontouchend = function(f) {
        if (Lpress != null) { clearTimeout(Lpress); Lpress = null; };
    };
    userdiv.ontouchmove = function(f) {
        if (Lpress != null) { clearTimeout(Lpress); Lpress = null; };
    };

    try {
        if (typeof TopOn !== "undefined") {
              for (var it = 0; it < 10; it++) {
                if (TopOn[it].kull == gelen.kull) {
                    userdiv.querySelector("#SalonNickListeRozetDiv").classList.add("LbRzt" + it);
                    break;
                }
            }
        }
    } catch (e) {}

    return userdiv;
}
// V60: Sort the combined lobby by server-side creation sequence, not table number.
function m101SortLobby(root) {
    root=root||document.querySelector('#PencereAna #SalonMasalar');
    if(!root)return;
    var cards=Array.from(root.children).filter(function(n){return n.classList.contains('Mtr62Tekil')});
    var sorted=cards.slice().sort(function(a,b){
        var x=Number(a.getAttribute('data-masa-acilis')),y=Number(b.getAttribute('data-masa-acilis'));
        if(x>0&&y>0)return y-x;
        if(x>0||y>0)return x>0?-1:1;
        return 0; // preserve legacy relative order until all servers are updated
    });
    for(var i=0;i<sorted.length;i++)if(cards[i]!==sorted[i]){
        var node=sorted[i],at=cards.indexOf(node,i+1);
        if(at<0)continue;
        root.insertBefore(node,cards[i]);cards.splice(at,1);cards.splice(i,0,node);
    }
}
function masaekle(gelen,ekle = true)
{
if(masaTipi(gelen)=="BTK")
{
var masadiv = $('#IskeletSalonMasaBatakListe').clone();
// V59: Batak listesinde Okey ile ayni esli/essiz bilgi satiri.
if (!masadiv.find('#SalonMasaOkeyListeEs').length) {
    masadiv.find('#Mtr62BilgiSohbet').before('<div id="SalonMasaOkeyListeEs" class="Mtr62Bilgi FontML"></div><div style="clear: both;"></div>');
} 	
}
else
{
var masadiv = $('#IskeletSalonMasaOkeyListe').clone(); 
}				

var fvar=1;
if(masaTipi(gelen)=="BTK")
{
if(mfiltB.durum != "0" ||  mfiltB.mtipi != "0" || mfiltB.esli != "0" || mfiltB.duello != "0" || mfiltB.speed != "0")
{	
if(mfiltB.durum == "1" && gelen.drm !="1" && fvar==1)fvar=0;
if(mfiltB.durum == "2" && gelen.drm !="0" && fvar==1)fvar=0;
if(mfiltB.duello == "1" && gelen.due == "0" && fvar==1)fvar=0;
if(mfiltB.duello == "2" && gelen.due != "0" && fvar==1)fvar=0;
if(mfiltB.esli == "1" && gelen.es !="1" && fvar==1)fvar=0;
if(mfiltB.esli == "2" && gelen.es !="0" && fvar==1)fvar=0;
if(mfiltB.mtipi == "1" && gelen.mtipi !="0" && fvar==1)fvar=0;
if(mfiltB.mtipi == "2" && gelen.mtipi !="1" && fvar==1)fvar=0;
if(mfiltB.mtipi == "3" && gelen.mtipi !="2" && fvar==1)fvar=0;
}	
}
else
{
if(mfilt.durum != "0" || mfilt.gosterge != "0" || mfilt.renkli != "0" || mfilt.esli != "0" || mfilt.duello != "0" || mfilt.speed != "0")
{
if(mfilt.durum == "1" && gelen.drm !="1" && fvar==1)fvar=0;
if(mfilt.durum == "2" && gelen.drm !="0" && fvar==1)fvar=0;
if(mfilt.gosterge == "1" && gelen.gost !="1" && fvar==1)fvar=0;
if(mfilt.gosterge == "2" && gelen.gost !="0" && fvar==1)fvar=0;
if(mfilt.renkli == "1" && gelen.renk !="1" && fvar==1)fvar=0;
if(mfilt.renkli == "2" && gelen.renk !="0" && fvar==1)fvar=0;
if(mfilt.esli == "1" && gelen.es !="1" && fvar==1)fvar=0;
if(mfilt.esli == "2" && gelen.es !="0" && fvar==1)fvar=0;
if(mfilt.duello == "1" && gelen.due == "0" && fvar==1)fvar=0;
if(mfilt.duello == "2" && gelen.due != "0" && fvar==1)fvar=0;
if(mfilt.speed == "1" && gelen.speed !="0" && fvar==1)fvar=0;
if(mfilt.speed == "2" && gelen.speed !="2" && fvar==1)fvar=0
if(mfilt.speed == "3" && gelen.speed !="1" && fvar==1)fvar=0
}
}	
if(fvar==1)masadiv.removeClass("Gizli");
masadiv.removeAttr("id");
masadiv.find("#SalonMasaUstNick").off("click");
masadiv.find("#SalonMasaAltNick").off("click");
masadiv.find("#SalonMasaSagNick").off("click");
masadiv.find("#SalonMasaSolNick").off("click");
masadiv.find("#Mtr62NoDiv").text(gelen.no);
masadiv.attr("data-masa-acilis",Number(gelen.acilisSirasi)||0);
var ortakOyunTipi = masaTipi(gelen);
masadiv.attr('data-oyun-tipi', ortakOyunTipi);
if (lobiCokluOyun()) {
    masadiv.find('#Mtr62BilgiMasaNoStr').after('<span class="tek-lobi-oyun-etiketi ' + (ortakOyunTipi === 'BTK' ? 'tek-lobi-batak' : 'tek-lobi-okey') + '">' + (ortakOyunTipi === 'BTK' ? 'Batak' : 'Okey') + '</span>');
}
var gorunurTip = lobiCokluOyun() ? ($('#SalonMasaOyunFiltre').val() || 'ALL') : 'ALL';
if (gorunurTip !== 'ALL' && gorunurTip !== ortakOyunTipi) masadiv.addClass('masatip-filtre-disi');
if (!gelen.masano) gelen.masano = gelen.no;
masadiv.find("#Mtr62BilgiMasaNoStr").html(gelen.masano);
masadiv.find("#Mtr62BilgiPuan").html(gelen.puan+pstr);
gelen.dueM = 0;
if("undefined" !== typeof gelen.due && "" !== gelen.due && "0" != gelen.due)
{
masadiv.find("#Mtr62BilgiDuello").html(parseInt(gelen.due).toLocaleString()+" Puan");
masadiv.addClass("Mtr62Kirmizi"); 
masadiv.find("#Mtr62BilgiD").html("D�ello Masas�");
masadiv.find("#Mtr62BilgiIconDuello").removeClass("Gizli");
masadiv.find("#Mtr62BilgiIconDuello").attr('style','background-image: url("' + baseUrlA+ 'res/oyun/icon_masa_duello.png?ver='+Mtrv97+'");background-size: 90% 90%; background-repeat: no-repeat; background-position: center center;');
gelen.dueM = 1;
}
if(masaTipi(gelen)=="BTK")
{
if(gelen.mtipi == "0")  masadiv.addClass("ihale");
if(gelen.mtipi == "1")  masadiv.addClass("ihalea");
if(gelen.mtipi == "2")  masadiv.addClass("kmaca");
}    
masadiv.find("#Mtr62IzleButon").find('div:first').attr('style','background-image: url("' + baseUrlA+ 'res/oyun/icon_izle.png?ver='+Mtrv97+'"); background-size: 60% 60%; background-repeat: no-repeat; background-position: center center; height:100%;width:100%');
if(gelen.nm1!="0")
{
var uavatar = '';
if(gelen.nm1 == "2")uavatar = baseUrlA + "res/robot.svg?ver="+Mtrv97;
if(gelen.nm1 == "3"){
	uavatar = baseUrlA + "res/oyun/o_robot.png?ver="+Mtrv97;
	}
masadiv.find("#SalonMasaUstButon").addClass("Gizli");    
masadiv.find("#SalonMasaUstNick").removeClass("Gizli");    
masadiv.find("#SalonMasaUstNickID").html(gelen.n1);

if(gelen.nm1=="1")
{
var ubul = mydata.users.find(s => s.kull === gelen.n1);
if(ubul)uavatar = ubul.avtr;
masadiv.find("#SalonMasaUstNick").on("click",function(){ozelac(gelen.n1,1)});
}
masadiv.find("#SalonMasaUstNickImg").attr("src",uavatar);
}
if(gelen.nm2!="0")
{
var uavatar = '';
if(gelen.nm2 == "2")uavatar = baseUrlA + "res/robot.svg?ver="+Mtrv97;
if(gelen.nm2 == "3"){
	uavatar = baseUrlA + "res/oyun/o_robot.png?ver="+Mtrv97;
	}
masadiv.find("#SalonMasaSolButon").addClass("Gizli");    
masadiv.find("#SalonMasaSolNick").removeClass("Gizli");    
masadiv.find("#SalonMasaSolNickID").html(gelen.n2);

if(gelen.nm2=="1")
{
var ubul = mydata.users.filter(function(s){return s.kull == gelen.n2});
if(ubul.length>0)uavatar = ubul[0].avtr;
masadiv.find("#SalonMasaSolNick").on("click",function(){ozelac(gelen.n2,1)});
}
masadiv.find("#SalonMasaSolNickImg").attr("src",uavatar);
}
if(gelen.nm3!="0")
{
var uavatar = '';
if(gelen.nm3 == "2")uavatar = "res/robot.svg?ver="+Mtrv97;
if(gelen.nm3 == "3"){
	uavatar = baseUrlA + "res/oyun/o_robot.png?ver="+Mtrv97;
	}
masadiv.find("#SalonMasaAltButon").addClass("Gizli");    
masadiv.find("#SalonMasaAltNick").removeClass("Gizli");    
masadiv.find("#SalonMasaAltNickID").html(gelen.n3);


if(gelen.nm3=="1")
{
var ubul = mydata.users.filter(function(s){return s.kull == gelen.n3});
if(ubul.length>0)uavatar = ubul[0].avtr;
masadiv.find("#SalonMasaAltNick").on("click",function(){ozelac(gelen.n3,1)});
}
masadiv.find("#SalonMasaAltNickImg").attr("src",uavatar);
}
if(gelen.nm4!="0")
{
var uavatar = '';
if(gelen.nm4 == "2")uavatar = baseUrlA + "res/robot.svg?ver="+Mtrv97;
if(gelen.nm4 == "3"){
	uavatar = baseUrlA + "res/oyun/o_robot.png?ver="+Mtrv97;
	}
masadiv.find("#SalonMasaSagButon").addClass("Gizli");    
masadiv.find("#SalonMasaSagNick").removeClass("Gizli");    
masadiv.find("#SalonMasaSagNickID").html(gelen.n4);

if(gelen.nm4=="1")
{
var ubul = mydata.users.filter(function(s){return s.kull == gelen.n4});
if(ubul.length>0)uavatar = ubul[0].avtr;
masadiv.find("#SalonMasaSagNick").on("click",function(){ozelac(gelen.n4,1)});
}
masadiv.find("#SalonMasaSagNickImg").attr("src",uavatar);
}

if(masaTipi(gelen)=="BTK")
{
if("undefined"  === typeof gelen.yan)gelen.yan="0";
if(gelen.mtipi=="0") mtipi = "�haleli";
if(gelen.mtipi=="1") mtipi = "�hale (Artt�rmal�)";
if(gelen.mtipi=="2") mtipi = "Koz Ma�a";
if(gelen.mtipi=="2" && gelen.yan && gelen.yan !="0") mtipi+=" (Yan " + gelen.yan +")";
masadiv.find("#SalonMasaBatakListeBatakTipi").html(mtipi);
var mhiz = "H�z : ";
if(gelen.speed=="1")mhiz+= "Yava�";
else if(gelen.speed=="2")mhiz+= "H�zl�";
else{mhiz+= "Normal";}
masadiv.find("#SalonMasaBatakListeSpeed").html(mhiz);
if(gelen.speed=="2")
{
masadiv.find("#Mtr62BilgiIconSpeed").attr('style','background-image: url("' + baseUrlA+ 'res/oyun/masa_icon_speed_hizli.png?ver='+Mtrv97+'");background-size: 90% 90%; background-repeat: no-repeat; background-position: center center;');	
masadiv.find("#Mtr62BilgiIconSpeed").removeClass("Gizli");
}
if(gelen.speed=="1")
{
masadiv.find("#Mtr62BilgiIconSpeed").attr('style','background-image: url("' + baseUrlA+ 'res/oyun/masa_icon_speed_yavas.png?ver='+Mtrv97+'");background-size: 90% 90%; background-repeat: no-repeat; background-position: center center;');	
masadiv.find("#Mtr62BilgiIconSpeed").removeClass("Gizli");
}
}
else{
var mhiz = "H�z : ";
if(gelen.speed=="1")mhiz+= "Yava�";
else if(gelen.speed=="2")mhiz+= "H�zl�";
else{mhiz+= "Normal";}
masadiv.find("#SalonMasaOkeyListeSpeed").html(mhiz);
if(gelen.speed=="2")
{
masadiv.find("#Mtr62BilgiIconSpeed").attr('style','background-image: url("' + baseUrlA+ 'res/oyun/masa_icon_speed_hizli.png?ver='+Mtrv97+'");background-size: 90% 90%; background-repeat: no-repeat; background-position: center center;');	
masadiv.find("#Mtr62BilgiIconSpeed").removeClass("Gizli");
}
if(gelen.speed=="1")
{
masadiv.find("#Mtr62BilgiIconSpeed").attr('style','background-image: url("' + baseUrlA+ 'res/oyun/masa_icon_speed_yavas.png?ver='+Mtrv97+'");background-size: 90% 90%; background-repeat: no-repeat; background-position: center center;');	
masadiv.find("#Mtr62BilgiIconSpeed").removeClass("Gizli");
}


"1" == gelen.gost ? gosterge = "G�stergeli" : gosterge = "G�stergesiz"; 
masadiv.find("#SalonMasaOkeyListeGosterge").html(gosterge);
"1" == gelen.renk ? renk = "Renkli" : renk = "Renksiz"; 
masadiv.find("#SalonMasaOkeyListeRenk").html(renk);
}
"1" == gelen.es ? esli = "E�li" : esli = "E�siz"; 
masadiv.find("#SalonMasaOkeyListeEs").html(esli);
"1" == gelen.shbt ? sohbet = "Sohbet A��k" : sohbet = "Sohbet Kapal�"; 
masadiv.find("#Mtr62BilgiSohbet").html(sohbet);
"1" == gelen.izlyc ? izle = "�zleyiciye A��k" : izle = "�zleyiciye Kapal�"; 
masadiv.find("#Mtr62BilgiIzlyc").html(izle);
masadiv.find("#Mtr62BilgiIzlycSayi").html("�zleyiciler : "+gelen.izlsay);
"1" == gelen.drm ? durum = "Oynan�yor" : durum = "Ba�lamad�"; 
masadiv.find("#Mtr62BilgiDurum").html(durum);
if(gelen.om == "1")
{
masadiv.find("#Mtr62BilgiIconOzel").removeClass("Gizli");
}
if(gelen.sf == "1")
{
masadiv.find("#Mtr62BilgiIconSifre").removeClass("Gizli");
}
if("undefined" !== typeof gelen.mikon && gelen.mikon != "0")
{
masadiv.find("#Mtr62BilgiOzelIcon").removeClass("Gizli");
try{
vrm = window.AyarMasaNumaraResimListe[(gelen.mikon-1)][1];	
masadiv.find("#Mtr62BilgiOzelIcon").css('background-image', 'url(" '+vrm+ ' ")');
}
catch(e){}
}
else
{
masadiv.find("#Mtr62BilgiOzelIcon").addClass("Gizli");	
}
if("undefined" !== typeof gelen.mname && gelen.mname != "")
{
masadiv.find("#Mtr6m").removeClass("Gizli");
masadiv.find("#Mtr62mc").html(gelen.mname);
masadiv.find("#Mtr62mcs").attr("style","height:88%");
}
else
{
masadiv.find("#Mtr6m").addClass("Gizli");	
}


masadiv.find("#SalonMasaAltButon").on("click",function(){
if(mydata.gitip == 1)
{
dialoguyari("Misafirken masaya oturamazs�n�z, L�tfen kay�t olunuz.","Hata",null);
return;	
}		
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"OTUR"},{"prm":gelen.no},{"prm":"2"}]};
var dueuyar = mydata.lobidata.dueuyar;
if(mydata.lobidata.duedrm == "0")
{
dueuyar=0;
}
if(mydata.lobidata.duedrm == "1" && strInt(mydata.lobidata.yetkis) < 1 && strInt(mydata.lobidata.prem)< 1)
{
dueuyar=0;
}
if(gelen.dueM == 1 && dueuyar == "1")
{
dialogonay("D�ello masaya oturmak �zeresiniz,<br>"+parseInt(gelen.due).toLocaleString()+" Puan kaybedenden kazanana aktar�l�r,<br>Yinede oturmak istiyor musunuz?","Onay Sorusu",function(){
ws.send(jsy(gdata));
})   	
}
else
{
ws.send(jsy(gdata));     
}

})
masadiv.find("#SalonMasaUstButon").on("click",function(){
if(mydata.gitip == 1)
{
dialoguyari("Misafirken masaya oturamazs�n�z, L�tfen kay�t olunuz.","Hata",null);
return;	
}		
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"OTUR"},{"prm":gelen.no},{"prm":"0"}]};
var dueuyar = mydata.lobidata.dueuyar;
if(mydata.lobidata.duedrm == "0")
{
dueuyar=0;
}
if(mydata.lobidata.duedrm == "1" && strInt(mydata.lobidata.yetkis) < 1 && strInt(mydata.lobidata.prem)< 1)
{
dueuyar=0;
}
if(gelen.dueM == 1 && dueuyar == "1")
{
dialogonay("D�ello masaya oturmak �zeresiniz,<br>"+parseInt(gelen.due).toLocaleString()+" Puan kaybedenden kazanana aktar�l�r,<br>Yinede oturmak istiyor musunuz?","Onay Sorusu",function(){
ws.send(jsy(gdata));
})   	
}
else
{
ws.send(jsy(gdata));     
}    
})
masadiv.find("#SalonMasaSolButon").on("click",function(){
if(mydata.gitip == 1)
{
dialoguyari("Misafirken masaya oturamazs�n�z, L�tfen kay�t olunuz.","Hata",null);
return;	
}		
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"OTUR"},{"prm":gelen.no},{"prm":"1"}]};
var dueuyar = mydata.lobidata.dueuyar;
if(mydata.lobidata.duedrm == "0")
{
dueuyar=0;
}
if(mydata.lobidata.duedrm == "1" && strInt(mydata.lobidata.yetkis) < 1 && strInt(mydata.lobidata.prem)< 1)
{
dueuyar=0;
}
if(gelen.dueM == 1 && dueuyar == "1")
{
dialogonay("D�ello masaya oturmak �zeresiniz,<br>"+parseInt(gelen.due).toLocaleString()+" Puan kaybedenden kazanana aktar�l�r,<br>Yinede oturmak istiyor musunuz?","Onay Sorusu",function(){
ws.send(jsy(gdata));
})   	
}
else
{
ws.send(jsy(gdata));     
}  
})
masadiv.find("#SalonMasaSagButon").on("click",function(){
if(mydata.gitip == 1)
{
dialoguyari("Misafirken masaya oturamazs�n�z, L�tfen kay�t olunuz.","Hata",null);
return;	
}		
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"OTUR"},{"prm":gelen.no},{"prm":"3"}]};
var dueuyar = mydata.lobidata.dueuyar;
if(mydata.lobidata.duedrm == "0")
{
dueuyar=0;
}
if(mydata.lobidata.duedrm == "1" && strInt(mydata.lobidata.yetkis) < 1 && strInt(mydata.lobidata.prem)< 1)
{
dueuyar=0;
}
if(gelen.dueM == 1 && dueuyar == "1")
{
dialogonay("D�ello masaya oturmak �zeresiniz,<br>"+parseInt(gelen.due).toLocaleString()+" Puan kaybedenden kazanana aktar�l�r,<br>Yinede oturmak istiyor musunuz?","Onay Sorusu",function(){
ws.send(jsy(gdata));
})   	
}
else
{
ws.send(jsy(gdata));     
}   
})
masadiv.find("#Mtr62IzleButon").on("click",function(){
if(mydata.gitip == 1)
{
dialoguyari("Misafirken masa izleyemezsiniz, L�tfen kay�t olunuz.","Hata",null);
return;	
}		
var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"IZLE"},{"prm":gelen.no},{"prm":"3"}]};
ws.send(jsy(gdata));     
})
masaRozetKartUygula(masadiv, gelen, ortakOyunTipi);
if (ekle) {
        $(mydata.pencere["lobi0"]).find('#SalonMasalar').prepend(masadiv);
    }
return masadiv;    
}
function usort(gelen)
{
gelen = gelen.sort(function(a,b){
if(a.yetki != b.yetki){return b.yetki - a.yetki;}
if(a.prem != b.prem && parseInt(a.yetki)<1) {return b.prem - a.prem;}
atitle = a.kull;
btitle = b.kull;
return atitle.localeCompare(btitle,'tr');
});
return gelen;    
}
function smilesay(gelen)
{
var yazi = gelen;
var esay =0;
$.each(window.AyarSmileyListe, function(index) 
{
try{	
var img = window.AyarSmileyListe[index][1];
var idata = window.AyarSmileyListe[index][0];
idata = idata.split("<").join("&lt;");
idata = idata.split(">").join("&gt;");
var isay = yazi.split(idata.toLowerCase()).length;
var isayu = yazi.split(idata.toUpperCase()).length;
if(isay>1)esay = esay+(isay-1);
if(isayu>1)esay = esay+(isayu-1);
}
catch(e)
{} 
});
return esay;
}

function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

var _cachedSmileyRegex = null;
var _smileyMap = {};

function initSmileyCache() {
    if (!window.AyarSmileyListe || window.AyarSmileyListe.length === 0) return;

    _smileyMap = {};
    var patternler = [];

    $.each(window.AyarSmileyListe, function(index, item) {
        try {
            var idata = item[0];
            var imgPath = item[1];

            var rawKod = idata.split("<").join("&lt;").split(">").join("&gt;");
            var keyLower = rawKod.toLowerCase();

            _smileyMap[keyLower] = baseUrlA + imgPath + "?ver=" + Mtrv97;
            patternler.push(escapeRegex(rawKod));
        } catch (e) {}
    });

    patternler.sort(function(a, b) {
        return b.length - a.length;
    });

    if (patternler.length > 0) {
        _cachedSmileyRegex = new RegExp(patternler.join("|"), "gi");
    }
}

function smilekont(gelen) {
    if (!gelen || typeof gelen !== "string") return gelen;

    if (!_cachedSmileyRegex) {
        initSmileyCache();
    }

    if (!_cachedSmileyRegex) return gelen;

    var smileyCount = 0;
    var limit = window.SmileFlood || 6;

    return gelen.replace(_cachedSmileyRegex, function(matched) {
        var key = matched.toLowerCase();
        var imgUrl = _smileyMap[key];
        
        if (imgUrl) {
            smileyCount++;
            if (smileyCount > limit) {
                return ""; 
            }
            return '<img src="' + imgUrl + '" class="IconSmileyYazi">&nbsp;&nbsp;';
        }
        return matched;
    });
}
function lmesaj(gelen)
{
gelen = gelen.trim();
if(gelen=='')return;
gelen = gelen.replace(/&/g, "&amp;").replace(/>/g, "&gt;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

var gdata = { "proto": skomuter , "veri": [{"prm":"USER"},{"prm":"LMESAJ"},{"prm":gelen}]};
ws.send(jsy(gdata));    
}
function mmesaj(no,gelen)
{
gelen = gelen.trim();
if(gelen=='')return;
gelen = gelen.replace(/&/g, "&amp;").replace(/>/g, "&gt;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

var gdata = { "proto": skomuter , "veri": [{"prm":"MASA"},{"prm":"MMESAJ"},{"prm":no},{"prm":gelen}]};
ws.send(jsy(gdata));    
}
function omesaj(kim,gelen)
{
gelen = gelen.trim();
if(gelen=='')return;
gelen = gelen.replace(/&/g, "&amp;").replace(/>/g, "&gt;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

var gdata = { "proto": skomuter , "veri": [{"prm":"USER"},{"prm":"OMESAJ"},{"prm":kim},{"prm":gelen}]};
ws.send(jsy(gdata)); 
var P = {};
P.kull = mydata.kull;
P.kull2 = kim;
P.msj = gelen;
P.yrnk = mydata.lobidata.yrnk;
P.nrnk = mydata.lobidata.nrnk;
P.yetki = mydata.lobidata.yetkis;
P.prem = mydata.lobidata.prem;
ozelyaz(P);
}
function amesaj(kim,gelen)
{
gelen = gelen.trim();
if(gelen=='')return;
gelen = gelen.replace(/&/g, "&amp;").replace(/>/g, "&gt;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
var gdata = { "proto": skomuter , "veri": [{"prm":"USER"},{"prm":"AMESAJGND"},{"prm":kim},{"prm":gelen}]};
ws.send(jsy(gdata)); 
}





function zmesaj(a,b,c)
{
c= strInt(c);	
if(c == null || c<4000) c = 4000;	
var mdiv = mydata.pencere["masa"+a];
if(!mdiv)return;
mdiv.find("#MasaDivZamanliMesaj").html(b);	
mdiv.find("#MasaDivZamanliMesajDis").css({'visibility':'visible'});	
if ("undefined" !== typeof zamane) {clearTimeout(zamane);zamane = void !0;}
zamane = setTimeout(function()
{
mdiv.find("#MasaDivZamanliMesajDis").css({'visibility':'hidden'});
},c);	
}
function MGS(gelen)
{
var M1=this;
M1.id = gelen;
M1.ms = 0;
M1.Pt = void 0;
M1.Pv = 0;
M1.ksaniye = 0; 
M1.sira = void 0;
M1.dbul = mydata.pencere["masa"+M1.id];
if (M1.dbul.length<1) {return false;}
this.sayac = function()
{
try{
bsaniye = (M1.ms/10);
M1.dbul = mydata.pencere["masa"+M1.id];
if (M1.dbul.length<1) {return false;}
var c = M1.dbul.find("#Mtr3687");
var A = Math.floor((new Date().getTime() / 100) - M1.Pv);
M1.ksaniye =  Math.floor(bsaniye -  (strInt(A)/10));
if (M1.ksaniye<0) {M1.ksaniye=0; M1.stop();}
if(M1.ksaniye>5) {sfont = "#ffffff";}
if(M1.ksaniye<=5){sfont = "#0d4769"; }
ctw = c.width();
cth= c.height();
cfont = Math.floor(18 * cth / 50)+"px Arial";
lno = 2 * Math.floor(ctw / 10);
xSaniye = 2 * Math.PI / A;
xBaslangic = 1.5 * Math.PI;
Vge = mydata.tablar["masa"+M1.id];
if(Vge.hasClass("tabAktif"))
{
var ctx = M1.dbul.find("#Mtr3687").get(0).getContext("2d");
ctx.clearRect(0, 0,ctw, cth);
ctx.font = cfont+" Arial";
ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.fillStyle = "#ffffff";
ctx.fillText(M1.ksaniye, ctw/2, (cth/2));
ctx.strokeStyle = sfont;
ctx.lineWidth = lno;
ctx.beginPath();
toplam = (2 * Math.PI / (bsaniye))*(A/10);
xsa = (2 * Math.PI / (365));
ctx.arc((ctw/2), (cth/2), ((ctw-lno)/2), xBaslangic , xBaslangic+(toplam));
ctx.stroke();
}
if(0 == A % 10)
{
if(M1.dbul.find("#OkeyOrtaTaslar").hasClass("MasaRenkSiraSizde") && M1.ksaniye < 6)
{
if(mydata.lobidata.ses=="0")
{
document.getElementById("sesSure15").play();
}
}
if (M1.ksaniye<1)
{
}
else
{
if("undefined" === typeof mydata.masadata[M1.id]) {return false;}
}
}
}
catch(e){ console.log(e);}
};
this.start = function()
{
void 0 != M1.Pt && (clearInterval(M1.Pt), M1.Pt = void 0);	
M1.Pv =	Math.floor((new Date().getTime()/100)) ;
M1.Pt = setInterval(function(){
M1.sayac();	
},100);
};
this.stop = function()
{
void 0 != M1.Pt && (clearInterval(M1.Pt), M1.Pt = void 0);
var c = M1.dbul.find("#Mtr3687");
var ctx = M1.dbul.find("#Mtr3687").get(0).getContext("2d");
ctw = c.width();
cth= c.height();
ctx.clearRect(0, 0,ctw, cth);
ctx.fillText("0", ctw/2, (cth/2));
};
}
function ozelac(P,d)
{
//if(mydata.users.filter(function(s){return s.kull == P}).length<1)return;	
if("undefined" === typeof mydata.pencere["private"+P])
{
var tabdiv = $("#IskeletTabButon").clone();
tabdiv.removeAttr("id");
tabdiv.removeClass("Gizli");
tabdiv.addClass("tabButonOrtakNC");
tabdiv.find("#TabIDDiv").text("private"+P);
var bus = $(mydata.usersd[P]);
var drmD = bus.find("#SalonNickListeOnlDurum");
var drmclass = "bi-check-circle-fill";
var drmrenk = "#88d64f";
if(drmD.hasClass("LbDrmMsg"))
{
drmclass= "bi-dash-circle-fill";
drmrenk = "#ff3200";
}
if(drmD.hasClass("LbDrmUzk"))
{
drmclass= "bi-clock-fill";
drmrenk = "#f8cf00";
}
tabdiv.find("#TabBaslik").html('<i class="drm bi '+drmclass+'" style="color:'+ drmrenk+'"></i> '+nduzelt(P));
tabdiv.find("#TabBaslik").on("click",function(){
$("#AnaTabicerik > div").addClass("Gizli");
$(mydata.pencere["private"+P]).removeClass("Gizli");
$('#AnaTablar > div').removeClass("tabAktif");
tabdiv.addClass("tabAktif");
tabdiv.removeClass("tabYeniVeri");
dizayn();
ozelscrl(P);
});
tabdiv.find("#TabKapatDiv").on("click",function()
{
if(tabdiv.hasClass("tabAktif"))mydata.tablar["lobi0"].trigger("click");
if (mydata.pencere["private"+P] && mydata.pencere["private"+P][0].mtrSesIptal) mydata.pencere["private"+P][0].mtrSesIptal();
if("undefined" !== typeof mydata.pencere["private"+P])$(mydata.pencere["private"+P]).remove();	
$(tabdiv).remove();
delete mydata.tablar["private"+P];
delete mydata.pencere["private"+P];
});
mydata.tablar["private"+P]=tabdiv;
tabdiv.insertBefore($( "#TabKlavuz3" ));
var maindiv = $('#IskeletOzel').clone();
maindiv.removeAttr("id");
maindiv.find('#TemizleButonDiv').attr('style','background-image: url("' + baseUrlA+ 'res/oyun/icon_temizle.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#IsmarlaButonDiv').attr('style','background-image: url("' + baseUrlA +window.AyarIsmarlaDef+'?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#GulButonDiv').attr('style','background-image: url("'+ baseUrlA + window.AyarSmileyDef+'?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#GonderButonDiv').attr('style','background-image: url("' + baseUrlA+ 'res/oyun/icon_gonder.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#ResuploadDiv').attr('style','background-image: url("' + baseUrlA+ 'res/oyun/resupload.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#OzelScrollKaydir').prop("checked",true);
maindiv.find("#OzelYaziInp").attr("placeholder","Mesaj�n�z...");
maindiv.find("#OzelYaziInp").attr("maxlength","200");
var Lpress ='';
maindiv.find(".Mtr172").on("touchstart", function(e) {
var M = this;
Lpress = setTimeout(function(){
$(M).trigger("contextmenu");
var clientX = e.originalEvent.touches[0].clientX;
var clientY = e.originalEvent.touches[0].clientY;
SwMenu(clientX,clientY);	
},500);
});
maindiv.find(".Mtr172").on("touchend touchmove",function()
{
if(Lpress!==null){clearTimeout(Lpress);Lpress=null;};
});
var Bdiv = maindiv.find("#GulNesneDiv");
var sml=1;
Bdiv.html("");
var fragment = document.createDocumentFragment();
var ozelInput = maindiv.find("#OzelYaziInp");
var iskeletIcon = $("#IskeletSmileyIcon");
$.each(window.AyarSmileyListe, function(index, item) {
    var idata = item[0]; 
    var mdiv = iskeletIcon.clone().removeAttr("id").removeClass("Gizli");
    mdiv.attr("title", idata);
    mdiv.addClass("MtrSmileyTikla");
    var mikon = mdiv.find('#IconImg');
    mikon.attr("alt", idata).addClass("MtrS-" + index);
    fragment.appendChild(mdiv[0]);
    sml++;
});
Bdiv[0].appendChild(fragment);
Bdiv.off("click", ".MtrSmileyTikla").on("click", ".MtrSmileyTikla", function() {
    var mevcutYazi = ozelInput.val();
    var smileyKodu = $(this).attr("title");
    ozelInput.val(mevcutYazi + smileyKodu);
});


maindiv.find("#TemizleButonDiv").on("click",function()
{
dialogonay(P+" ile olan sohbet ge�mi�inizi temizlemek istedi�inize emin misiniz?","Onay Sorusu",function(){
lhtml = '<div class="RenkSohbetTemizlendi Yazilar OrtaFont">*** �zel sohbet ge�mi�iniz temizlendi.</div>';
maindiv.find("#OzelYaziTahtasi").html(lhtml);
})    
});
maindiv.find("#GulButonDiv").on("click",function(event)
{
event.stopPropagation();  
maindiv.find(".Mtr562").blur();
maindiv.find("#GulNesneDiv").toggleClass("Gizli");    
});
maindiv.find("#IsmarlaNesneDiv").html('<div id="IsmarlaMenu" class="butonYesil butonText OrtaFont">Bilgiler</div><div style="clear: both;"></div>');
var sml=1;
$.each(window.AyarIsmarlaListe, function(index) 
{
var img = baseUrlA + window.AyarIsmarlaListe[index][3];
var mdiv = 	$("#IskeletIsmarlaIcon").clone();
mdiv.removeClass("Gizli");
mdiv.removeAttr("id");
mdiv.find('#IconImg').attr("src",img+"?ver="+Mtrv97);
mdiv.on("click",function()
{
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"USER"},{"prm":"ISMARLA"},{"prm":"4"},{"prm":index},{"prm":P}]}));	
});
maindiv.find("#IsmarlaNesneDiv").append(mdiv);
if(sml>4) {maindiv.find("#IsmarlaNesneDiv").append('<div style="clear: both;"></div>');sml=0;}
sml++;
});
maindiv.find("#IsmarlaButonDiv").on("click",function(event)
{
if(mydata.gitip == 1)
{
dialoguyari("Misafirken Ismarlama yapamazs�n�z, L�tfen kay�t olunuz.","Hata",null);
return;	
}		
event.stopPropagation();  
maindiv.find("#IsmarlaNesneDiv").toggleClass("Gizli");
});
maindiv.find("#OzelYaziInp").on("keydown",function(e)
{
if (e.keyCode === 9)return false;
if (e.key === 'Enter' || e.keyCode === 13)
{
e.preventDefault();
omesaj(P,this.value);	
this.value = '';
return false;
}    
});
maindiv.find("#GonderButonDiv, #GonderButonMobilDiv").on("click",function()
{
var msa = maindiv.find("#OzelYaziInp");
omesaj(P,msa.val());
msa.val("");    
});
// �zel sohbet: WhatsApp benzeri ses kaydet / dinle / g�nder.
sesButonuEkle(maindiv, P, "ozel");
maindiv.find("#ResuploadDiv").on("click",function()
{
if(mydata.lobidata.rgo=="0")
{
var hme = "Bu �zellik Kapal�.";	
dialoguyari(hme,"Hata",null);
$("#resvalue").html("<span style='color:red'><b>"+hme+"</b></span>");
$("#ressec").attr("disabled","disabled");
return;	
}	
if(mydata.lobidata.rgo=="1" && mydata.lobidata.yetkis == "0" && mydata.lobidata.prem == "0")
{
var hme = "Bu �zelli�i sadece Gold yada Yetkili kullanabilir.";	
dialoguyari(hme,"Hata",null);
$("#resvalue").html("<span style='color:red'><b>"+hme+"</b></span>");
$("#ressec").attr("disabled","disabled");
return;	
}	
if(mydata.lobidata.rgo=="2" && mydata.lobidata.yetkis == "0")
{
var hme = "Bu �zelli�i Yetkili kullanabilir.";		
dialoguyari(hme,"Hata",null);
$("#resvalue").html("<span style='color:red'><b>"+hme+"</b></span>");
$("#ressec").attr("disabled","disabled");
return;	
}	
if(strInt(mydata.lobidata.rgp)>strInt(mydata.lobidata.puan))
{
var hme = "Bu �zelli�i kullanabilmek i�in en az "+mydata.lobidata.rgp+" puan olmal�.";		
dialoguyari(hme,"Hata",null);
$("#resvalue").html("<span style='color:red'><b>"+hme+"</b></span>");
$("#ressec").attr("disabled","disabled");
return;	
}
$("#ressec").removeAttr("disabled");	
ResGonder("ozel",P);	
});
maindiv.find("#OzelEngelListeButon").on("click",function()
{
engellist();
});
maindiv.find("#OzelEngelButon").on("click",function()
{
engelles(P);
});
maindiv.find("#OzelArkadasEkleButon").on("click",function()
{
frendadd(P);
});
maindiv.find("#OzelArkadasCikarButon").on("click",function()
{
frenddel(P);
});
maindiv.find("#OzelArkadasListeButon").on("click",function()
{
frendliste();
});
maindiv.find("#OzelSikayetButon").on("click",function()
{
sikayetet(P);
});
maindiv.find("#OzelProfilButon").on("click",function()
{
var odiv = maindiv.find("#OzelProfilKisim2").clone();
odiv.removeAttr("id");
odiv.removeAttr("class");
if(maindiv.hasClass("Bayan"))
{
$(odiv).addClass("Bayan");
}
if(maindiv.hasClass("Erkek"))
{
$(odiv).addClass("Erkek");
}
var d = {"baslik":P+" Profil Bilgileri","icerik":odiv};
window.DialogGoster(d,{"yazi":"Tamam","islev":function(){$("#extramodal").find("#DlgButonKapat").click();}})
});
maindiv.find(".OzelAvatarImgDiv").off("click");
maindiv.find(".OzelAvatarImgDiv").on("click",function()
{
var icerik = $(this).find("img").clone();
var d = {"baslik":P+" Profil Resmi","icerik":icerik};
window.DialogGoster(d,{"yazi":"Tamam","islev":function(){$("#extramodal").find("#DlgButonKapat").click();}})
});
$("#MasaYaziTahtasi").contextMenu({
selector: '.Mtr172',
className: 'iw-contextMenu iw-created iw-cm-menu iw-curMenu OrtaFont',
autoHide: false,
trigger: 'right',
reposition: false,
items: {},
build:function(optf){
var aa = strInt(mydata.lobidata.yetkib);
var ab = strInt(mydata.lobidata.yetkib2);
var pdiv = $(optf).parent().attr("id");	
if(pdiv=="DavetNickler"){return false;}    
this.items= {};
masano = 	$(optf).closest(".Tab").attr("id");
masano = masano.split("masa")[1];
bumasa = mydata.masadata[masano];
if(bumasa.op == mydata.kull)bmyet=1;
if(bmyet==1 || mydata.lobidata.yetkis>1)
{
this.items.msohbet = {"name":"Masa Sohbetini A�/Kapat"};	
this.items.mizle = {"name":"Masay� izleyiciye A�/Kapat"};
this.items.mtemizle = {"name":"Masa Sohbetini Temizle"};	
if(mydata.lobidata.yetkis>1)this.items.mdagit = {"name":"Masay� Da��t (Masadakileri At)"};	
}
},
callback: function(itemKey, opt){ 
}
});
$(maindiv).contextMenu({
selector: '.Mtr172',
className: 'iw-contextMenu iw-created iw-cm-menu iw-curMenu OrtaFont',
autoHide: false,
trigger: 'right',
reposition: false,
items: {},
build:function(optf){
var aa = strInt(mydata.lobidata.yetkib);
var ab = strInt(mydata.lobidata.yetkib2);
var pdiv = $(optf).parent().attr("id");	
if(pdiv=="DavetNickler"){return false;}    
this.items= {};
if(mydata.frendlist.filter(function(s){return s.kim == P}).length>0)
{
this.items.frenddel = {"name":"Arkada� Kald�r"};
}
else
{
this.items.frendadd = {"name":"Arkada� Ekle"};
}
this.items.frendlist = {"name":"Arkada� Listeniz"};
if(mydata.engelist.filter(function(s){return s.kim == P}).length>0)
{
this.items.engelles = {"name":"Engel Kald�r"};
}
else
{
this.items.engelle = {"name":"Engelle"};
}
this.items.engelist = {"name":"Engel Listeniz"};
var pgacik = 1;
if("undefined" !== typeof window.pgonder && window.pgonder == 0) pgacik = 0;
if(strInt(mydata.lobidata.yetkis)>4)pgacik = 1;
if(pgacik==1 && mydata.gitip!=1)this.items.pgonder = {"name":"Puan G�nder"};
if(aa>1)this.items.mgoster = {"name":"Masa Durumu G�ster"};
if((aa & 65536)!==0)this.items.kill = {"name":"Sunucudan At (Kill)"};
if((aa & 131072)!==0) this.items.sus = {"name":"Sustur","items":{"sustur":{"name":"Sustur (S�reli)"},"susturs":{"name":"Sustur (S�resiz)"},"susturac":{"name":"Sustur A�"}}};
if((aa & 32)!==0) this.items.prem = {"name":"Premium","items":{"premle":{"name":"S�reli Premium"},"premles":{"name":"S�resiz Premium"},"premkaldir":{"name":"Premium �ptal Et"}}};
if((aa & 4096)!==0) this.items.ban = {"name":"Ban Men�s�","items":{"banla":{"name":"Banla (S�reli)"}}};
if((aa & 4096)!==0 &&  (aa & 8192)!==0) this.items.ban.items.banlas = {"name":"Banla (S�resiz)"};
if(ab>1)
{
this.items.ext = {"name":"Extra ��lemler"};
this.items.ext.items = {};
if((ab & 4)!==0) this.items.ext.items.ipbak = {"name":"�p Adresine Bak"};
if((ab & 4)!==0) this.items.ext.items.ipbul = {"name":"Ayn� IP'leri Bul"};
if((ab & 4)!==0) this.items.ext.items.ipbulv = {"name":"Ayn� IP'leri Bul (Vt)"};	
if((ab & 2)!==0) this.items.ext.items.tarayici = {"name":"Taray�c� Bilgisini G�ster"};	
this.items.ext.items.girisz = {"name":"Giri� Zaman�"};
if((ab & 8)!==0) this.items.ext.items.islemsiz = {"name":"��lem Yapmama S�resi"};	
}
},
callback: function(itemKey, opt){ 
 console.log("Clicked on "+itemKey+" on element "+opt.$trigger.attr("id"));
var tikuser=P;
if(itemKey == "frendadd"){frendadd(tikuser);}
else if(itemKey == "frenddel"){frenddel(tikuser);}
else if(itemKey=="frendlist"){frendliste();}
else if(itemKey == "engelle"){engelles(tikuser);}
else if(itemKey == "engelles"){engelles(tikuser);}
else if(itemKey=="engelist"){engellist();}
else if(itemKey=="pgonder"){
dialoginput(tikuser+" Puan G�nder","Ka� Puan",function(Js)
{
if(Js=="")
{
var rutext = "Puan Girmediniz.";
dialoguyari(rutext, "Hata",null);
return false;	
}
if(isNaN(Js))
{
var rutext = "Puan Giri�i Say� Olmal�";
dialoguyari(rutext, "Hata",null);
return false;	
}
if(Js<strInt(1E4))
{
var rutext = "Puan en az 10000 olmal�";
dialoguyari(rutext, "Hata",null);
return false	
}
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"PUANAKTAR"},{"prm":tikuser},{"prm":Js}]}));
$("#modalInput").find("#DlgButonKapat").trigger("click");	
});	
}
else if(itemKey=="mgoster"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASADURUMUGOSTER"},{"prm":tikuser}]}));	
}
else if(itemKey=="kill"){
dialoginput(tikuser+" - Sunucudan At (Kill)","Sebep",function(Js){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"KILLAT"},{"prm":tikuser},{"prm":Js}]}));
$("#modalInput").find("#DlgButonKapat").trigger("click");	
});
}
else if(itemKey=="sustur"){
$("#modalInputSureli").addClass("show");
$("#modalInputSureli").find("#modalbaslik").html(tikuser+" - S�reli Sustur");
$("#modalInputSureli").find("#DlgButonKapat, #DlgButonIptal").off("click");
dpicker($("#modalInputSureli").find("#DlgInputSureTarih"));
timepicker($("#modalInputSureli").find("#DlgInputSureSaat"));
$("#modalInputSureli").find("#DlgInputSureStr").val("");
$("#modalInputSureli").find("#DlgInputDiv").html("Sebep:");
var dty = (new Date().getTime()/1E3);
$("#modalInputSureli").find("#DlgInputSureTarih").val(btarihcevir(dty));
$("#modalInputSureli").find("#DlgInputSureSaat").val(bsaatcevir(dty+3600));
$("#modalInputSureli").find("#DlgButonKapat, #DlgButonIptal").on("click",function(){$("#modalInputSureli").removeClass("show")});
$("#modalInputSureli").find("#DlgButonTamam").off("click");
$("#modalInputSureli").find("#DlgButonTamam").on("click",function(){
var S = $("#modalInputSureli").find("#DlgInputSureStr").val();
var D = $("#modalInputSureli").find("#DlgInputSureTarih").val();
D1 = D.split(".");
D = D1[2]+"-"+D1[1]+"-"+D1[0]; 
var T = $("#modalInputSureli").find("#DlgInputSureSaat").val();
var DT = D+" "+T;
var st = (new Date(DT).getTime()/1E3);
if(S=="")
{
dialoguyari("L�tfen sebep belirtiniz","Hata",function(){$("#modalInputSureli").find("#DlgInputSureStr").focus()});
return;
}
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"EKLE"},{"prm":tikuser},{"prm":S},{"prm":st}]}));
$("#modalInputSureli").removeClass("show");
});
}
else if(itemKey=="susturs"){
dialoginput(tikuser+" - S�resiz Sustur","Sebep",function(S){
if(S=="")
{
dialoguyari("L�tfen sebep belirtiniz","Hata",function(){$("#modalInput").find("#DlgInputStr").focus()});
return;
}
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"EKLE"},{"prm":tikuser},{"prm":S},{"prm":"0"}]}));
$("#modalInput").find("#DlgButonKapat").trigger("click");	
});	
}
else if(itemKey=="susturac")
{
dialogonay(tikuser+" kullan�c�s�n�n susturmas� a��ls�n m�?","Onay",function(){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"SIL"},{"prm":tikuser}]}));
});
}
else if(itemKey=="premle"){
$("#modalInputSureli").addClass("show");
$("#modalInputSureli").find("#modalbaslik").html(tikuser+" - Zamanl� Gold �ye yap");
$("#modalInputSureli").find("#DlgButonKapat, #DlgButonIptal").off("click");
dpicker($("#modalInputSureli").find("#DlgInputSureTarih"));
timepicker($("#modalInputSureli").find("#DlgInputSureSaat"));
$("#modalInputSureli").find("#DlgInputSureStr").val("");
$("#modalInputSureli").find("#DlgInputDiv").html("Notunuz:");
var dty = (new Date().getTime()/1E3);
$("#modalInputSureli").find("#DlgInputSureTarih").val(btarihcevir(dty));
$("#modalInputSureli").find("#DlgInputSureSaat").val(bsaatcevir(dty+3600));
$("#modalInputSureli").find("#DlgButonKapat, #DlgButonIptal").on("click",function(){$("#modalInputSureli").removeClass("show")});
$("#modalInputSureli").find("#DlgButonTamam").off("click");
$("#modalInputSureli").find("#DlgButonTamam").on("click",function(){
var S = $("#modalInputSureli").find("#DlgInputSureStr").val();
var D = $("#modalInputSureli").find("#DlgInputSureTarih").val();
D1 = D.split(".");
D = D1[2]+"-"+D1[1]+"-"+D1[0]; 
var T = $("#modalInputSureli").find("#DlgInputSureSaat").val();
var DT = D+" "+T;
var st = (new Date(DT).getTime()/1E3);
if(S=="")
{
dialoguyari("L�tfen Not belirtiniz","Hata",function(){$("#modalInputSureli").find("#DlgInputSureStr").focus()});
return;
}
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"EKLE"},{"prm":tikuser},{"prm":S},{"prm":"1"},{"prm":"0"},{"prm":"0"},{"prm":st},{"prm":"1"},{"prm":"0"},{"prm":"0"},{"prm":"0"},{"prm":"0"},{"prm":"0"}]}));
$("#modalInputSureli").removeClass("show");
});
}
else if(itemKey=="premles"){
	
dialoginput(tikuser+" - S�resiz Gold �ye yap","Notunuz",function(S){
if(S=="")
{
dialoguyari("L�tfen Not belirtiniz","Hata",function(){$("#modalInput").find("#DlgInputStr").focus()});
return;
}
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"EKLE"},{"prm":tikuser},{"prm":S},{"prm":"1"},{"prm":"0"},{"prm":"0"},{"prm":"0"},{"prm":"1"},{"prm":"0"},{"prm":"0"},{"prm":"0"},{"prm":"0"},{"prm":"0"}]}));	
$("#modalInput").find("#DlgButonKapat").trigger("click");
});	
}
else if(itemKey=="premkaldir")
{
dialogonay(tikuser+" kullan�c�s�n�n Gold �yeli�i al�ns�n m�?","Onay",function(){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"SIL"},{"prm":tikuser}]}));
});
}
else if(itemKey=="banla"){
banp(tikuser);
}
else if(itemKey=="banlas"){
banps(tikuser);
}
else if(itemKey=="ipbak"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"IPGOSTER"},{"prm":tikuser}]}));
}
else if(itemKey=="ipbul"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"AYNIIPGOSTER"},{"prm":tikuser},{"prm":"0"}]}));
}
else if(itemKey=="ipbulv"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"AYNIIPGOSTER"},{"prm":tikuser},{"prm":"1"}]}));
}
else if(itemKey=="tarayici"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"TARAYICIBILGIGOSTER"},{"prm":tikuser}]}));
}
else if(itemKey=="girisz"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"GIRISZAMANI"},{"prm":tikuser}]}));
}
else if(itemKey=="islemsiz"){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ISLEMYAPMAMASURESI"},{"prm":tikuser}]}));
}
        return true;
    },
events: {
show : function(options){
}
}	   
});
mydata.pencere["private"+P] = maindiv;	
$("#AnaTabicerik").append(maindiv);
ws.send(jsy({ "proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"PROFILAL"},{"prm":P}]}));	
}	
if(d==1)mydata.tablar["private"+P].find("#TabBaslik").trigger("click");		
}

// =================== �ZEL SOHBET SESL� MESAJLAR ===================
// WebSocket ile yaln�zca sesin ID'si iletilir; dosyalar HTTPS POST ile y�klenir.
function sesSunucuAdresi() {
    return 'https://' + sunucuURL + ':' + mydata.odaport;
}
function sesMesajHTML(P) {
    if (!modulAcik('SES')) return '<span>Sesli mesaj mod�l� kapal�.</span>';
    var id = String(P.sesId || '');
    var ext = String(P.sesExt || '');
    if (!/^[a-f0-9]{40}$/.test(id) || !/^(webm|ogg|mp4)$/.test(ext))
        return '<span>Ses mesaj� kullan�lam�yor.</span>';
    var sure = Math.max(1, Math.min(30, parseInt(P.sesSure, 10) || 1));
    var src = (P.sesPort122 && /^\d{1,5}$/.test(String(P.sesPort122)) ? 'https://' + sunucuURL + ':' + P.sesPort122 : sesSunucuAdresi()) + '/__voice/' + id + '.' + ext;
    return '<span class="mtr-voice-message" style="display:inline-flex;align-items:center;gap:7px;vertical-align:middle;max-width:100%;flex-wrap:wrap;">' +
           '<span title="Sesli mesaj">\u{1f3a4}</span><audio controls preload="none" controlsList="nodownload" src="' + src + '" style="width:min(220px,57vw);max-width:100%;height:36px"></audio>' +
           '<small style="opacity:.7">' + sure + ' sn</small></span>';
}
async function sesTokenBekle() {
    if (!modulAcik('SES')) throw new Error('Sesli mesaj mod�l� kapal�.');
    if (mydata.sesToken) return mydata.sesToken;
    ws.send(jsy({proto:skomuter,veri:[{prm:'USER'},{prm:'SESTOKEN'}]}));
    // WS yan�t� ayr� onmessage olay�ndan gelir.
    var basla = Date.now();
    while (!mydata.sesToken && Date.now() - basla < 4000) {
        await new Promise(function(resolve) { setTimeout(resolve, 100); });
    }
    if (!mydata.sesToken) throw new Error('Sunucu ses g�nderme izni vermedi. Yeniden giri� yap�n.');
    return mydata.sesToken;
}

function aodaSesYetki122(no) {
    var u=mydata.lobidata || {};
    return String(no)==='1' ? Number(u.yetkis)>2 : ['2','3'].includes(String(no)) && Number(u.isdj)===1;
}
function aodaSesHTML122(mesaj) {
    var m=/^\[\[ASES:([0-9]{1,5}):([a-f0-9]{40}):(webm|ogg|mp4):([0-9]{1,2})\]\]$/.exec(String(mesaj||''));
    if (!m || Number(m[1])<1 || Number(m[1])>65535 || Number(m[4])<1 || Number(m[4])>30) return null;
    return sesMesajHTML({sesId:m[2],sesExt:m[3],sesSure:m[4],sesPort122:m[1]});
}
function sesButonuEkle(maindiv, hedef, yer) {
    // Mikrofon butonu herkese g�r�n�r; g�nderim alan yetkisine ve sunucu onay�na ba�l�d�r.
    yer = yer || 'ozel';
    if (!['ozel','lobi','masa','aoda'].includes(yer) || !mydata.lobidata || !modulAcik('SES') || (yer==='aoda' && !aodaSesYetki122(hedef))) return;
    if (!maindiv || !maindiv.length || maindiv.find('.mtr-voice-mic').length) return;
    var anchor = maindiv.find('#ResuploadDiv');
    if (!anchor.length || !window.MediaRecorder || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    // G�rseldeki gibi turkuaz daire �zerinde beyaz mikrofon SVG.
    var mic = $('<button type="button" class="btn btn-primary IconYaziB butonIcon mtr-voice-mic" title="Sesli mesaj kaydet" aria-label="Sesli mesaj kaydet">' +
        '<svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" focusable="false">' +
        '<rect x="9" y="2.2" width="6" height="12.8" rx="3" fill="white"/>' +
        '<path d="M6.4 11.2v2a5.6 5.6 0 0 0 11.2 0v-2M12 18.8V22" fill="none" stroke="white" stroke-width="1.6" stroke-linecap="round"/>' +
        '</svg></button>');
    mic.insertAfter(anchor);

    var panel = $('<div class="mtr-voice-panel"></div>').css({
        position:'fixed',bottom:'15px',right:'15px',width:'min(345px, calc(100vw - 30px))',
        maxWidth:'calc(100vw - 30px)',padding:'12px',background:'#182638',color:'#fff',
        border:'1px solid #4b7283',borderRadius:'12px',zIndex:99999,
        boxShadow:'0 6px 30px rgba(0,0,0,.35)',display:'none',boxSizing:'border-box',fontFamily:'Arial,sans-serif'
    });
    var info = $('<div style="font-size:13px;margin-bottom:8px;font-weight:bold;">\u{1f3a4} Sesli mesaj</div>');
    var sureYazi = $('<div style="font-size:13px;margin-bottom:8px;">Kaydediliyor: 00:00 / 00:30</div>');
    var dinle = $('<audio controls preload="metadata" style="width:100%;height:37px;display:none;margin-bottom:9px;"></audio>');
    var butonlar = $('<div style="display:flex;gap:7px;flex-wrap:wrap;"></div>');
    var bitir = $('<button type="button">\u{23f9} Bitir</button>');
    var gonder = $('<button type="button">\u{27a4} G�nder</button>').hide();
    var iptal = $('<button type="button" class="mtr-voice-cancel">�ptal</button>');
    [bitir,gonder,iptal].forEach(function(b) {
        b.css({padding:'7px 12px',borderRadius:'6px',border:'0',cursor:'pointer',fontWeight:'bold'});
    });
    bitir.css({background:'#d9534f',color:'#fff'});
    gonder.css({background:'#159e68',color:'#fff'});
    iptal.css({background:'#5f6978',color:'#fff'});
    butonlar.append(bitir,gonder,iptal);
    panel.append(info,sureYazi,dinle,butonlar);
    maindiv.append(panel);

    var stream=null, kayitci=null, parcali=[], blob=null, previewUrl='', baslangic=0;
    var durdurZaman=null, saatZaman=null, kayitIptal=false, yukleniyor=false, kayitSure=0;
    function medyaKapat() {
        clearTimeout(durdurZaman); clearInterval(saatZaman);
        durdurZaman = saatZaman = null;
        if (stream) { stream.getTracks().forEach(function(track) {track.stop();}); stream=null; }
    }
    function onizlemeyiSil() {
        dinle.get(0).pause(); dinle.removeAttr('src'); dinle.get(0).load();
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl=''; blob=null; parcali=[];
    }
    function iptalEt() {
        if (yukleniyor) return;
        kayitIptal=true;
        if (kayitci && kayitci.state === 'recording') { try {kayitci.stop();}catch(e){} }
        medyaKapat(); onizlemeyiSil();
        kayitci=null; panel.hide(); gonder.hide(); bitir.hide(); mic.removeClass('mtr-voice-recording').prop('disabled',false);
    }
    maindiv[0].mtrSesIptal = iptalEt;
    iptal.on('click', iptalEt);
    function kaydiBitir() {
        if (kayitci && kayitci.state === 'recording') {
            kayitSure = Math.max(1,Math.min(30,Math.ceil((Date.now()-baslangic)/1000)));
            kayitci.stop();
        }
    }
    bitir.on('click', kaydiBitir);
    mic.on('click', async function(e) {
        e.preventDefault(); e.stopPropagation();
        if (!modulAcik('SES')) return;
        if (kayitci && kayitci.state === 'recording') { kaydiBitir(); return; }
        if (yukleniyor) return;
        iptalEt();
        if (!mydata.bagli || !wss || wss.readyState !== 1) {
            dialoguyari('Ses kaydetmek i�in �nce oyuna ba�lan�n.', 'Hata', null); return;
        }
        if (mydata.gitip == 1) {
            dialoguyari('Misafirler sesli mesaj g�nderemez.', 'Hata', null); return;
        }
        try {
            stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
            // Sekme kapal�ysa mikrofonu yanl��l�kla a��k b�rakma.
            if (!maindiv.closest('body').length) { medyaKapat(); return; }
            var types = ['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg;codecs=opus'];
            var tip = typeof MediaRecorder.isTypeSupported === 'function' ? types.find(function(t) { return MediaRecorder.isTypeSupported(t); }) : null;
            var opts = {audioBitsPerSecond:24000};
            if (tip) opts.mimeType = tip;
            kayitci = new MediaRecorder(stream, opts);
            parcali=[]; blob=null; kayitIptal=false; kayitSure=0; baslangic=Date.now();
            kayitci.ondataavailable = function(ev) { if (ev.data && ev.data.size) parcali.push(ev.data); };
            kayitci.onerror = function() { medyaKapat(); dialoguyari('Ses kaydedilemedi.', 'Hata', null); iptalEt(); };
            kayitci.onstop = function() {
                medyaKapat(); mic.removeClass('mtr-voice-recording');
                if (kayitIptal) return;
                var mime = kayitci.mimeType || (parcali[0] && parcali[0].type) || '';
                var tam = mime.split(';')[0].toLowerCase();
                if (!['audio/webm','audio/mp4','audio/ogg'].includes(tam)) {
                    dialoguyari('Taray�c�n�z�n ses format� desteklenmiyor.', 'Hata', null); iptalEt(); return;
                }
                blob = new Blob(parcali, {type:tam});
                if (!blob.size || blob.size > 1024*1024) {
                    dialoguyari('Ses dosyas� 1 MB s�n�r�n� a�t� veya bo�.', 'Hata', null); iptalEt(); return;
                }
                previewUrl = URL.createObjectURL(blob);
                dinle.attr('src',previewUrl).show();
                bitir.hide(); gonder.show();
                sureYazi.text('Ses kaydedildi (' + kayitSure + ' sn). Dinleyip g�nderebilirsiniz.');
            };
            dinle.hide(); gonder.hide(); bitir.show(); panel.show(); mic.addClass('mtr-voice-recording');
            info.text('\u{1f534} ' + (yer === 'lobi' ? 'Lobiye' : yer === 'masa' ? (hedef + ' numaral� masaya') : (yer==='aoda' ? (String(hedef)==='1'?'Admin odas�na':'Yay�nc� odas�na') : (hedef + ' ki�isine'))) + ' sesli mesaj');
            kayitci.start(250);
            function saniyeGuncelle() {
                var zaman = Math.min(30,Math.floor((Date.now()-baslangic)/1000));
                sureYazi.text('Kaydediliyor: 00:' + String(zaman).padStart(2,'0') + ' / 00:30');
            }
            saniyeGuncelle();
            saatZaman=setInterval(saniyeGuncelle,250);
            durdurZaman=setTimeout(kaydiBitir,30000);
        } catch(e) {
            medyaKapat(); panel.hide();
            dialoguyari('Mikrofon a��lamad�. Taray�c�dan mikrofon izni verin (HTTPS gereklidir).', 'Hata', null);
        }
    });
    gonder.on('click', async function() {
        if (!modulAcik('SES') || !blob || yukleniyor) return;
        if (yer==='aoda' ? !aodaSesYetki122(hedef) : Number((mydata.lobidata || {})[yer+'ses']) !== 1) {
            dialoguyari('Bu sohbet alan�nda sesli mesaj g�nderme yetkiniz bulunmuyor.', 'Ses Yetkisi', null);
            return;
        }
        yukleniyor=true; gonder.prop('disabled',true).text('G�nderiliyor...');
        var aborter = typeof AbortController !== 'undefined' ? new AbortController() : null;
        var uploadTimer = aborter ? setTimeout(function() {aborter.abort();},20000) : null;
        try {
            var token = await sesTokenBekle();
            var sure = kayitSure;
            var adres = sesSunucuAdresi() + '/__voice/upload?yer=' + encodeURIComponent(yer);
            if (yer === 'ozel') adres += '&to=' + encodeURIComponent(hedef);
            if (yer === 'masa') adres += '&masa=' + encodeURIComponent(hedef);
            if (yer === 'aoda') adres += '&oda=' + encodeURIComponent(hedef);
            var resp = await fetch(adres, {
                method:'POST',body:blob,
                headers:{'X-Voice-Token':token,'X-Voice-Duration':String(sure)},
                ...(aborter ? {signal:aborter.signal} : {})
            });
            var data = await resp.json();
            if (!resp.ok || !data.ok || !/^[a-f0-9]{40}$/.test(data.id || ''))
                throw new Error(data.hata || 'Ses y�klenemedi');
            if (!wss || wss.readyState !== 1) throw new Error('Sunucu ba�lant�s� kesildi');
            var sesKomut = yer === 'ozel' ? 'OSESMESAJ' : yer === 'lobi' ? 'LSESMESAJ' : yer === 'aoda' ? 'ASESMESAJ' : 'MSESMESAJ';
            ws.send(jsy({proto:skomuter,veri:[{prm:'USER'},{prm:sesKomut},{prm:hedef},{prm:data.id}]}));
            yukleniyor=false; iptalEt(); // Sunucu onaylad���nda OSES olay� sohbeti g�nceller.
        } catch(e) {
            dialoguyari(e.message || 'Ses mesaj� g�nderilemedi.', 'Hata', null);
        } finally {
            if (uploadTimer) clearTimeout(uploadTimer);
            yukleniyor=false; gonder.prop('disabled',false).text('\u{27a4} G�nder');
        }
    });
}
// =================== /�ZEL SOHBET SESL� MESAJLAR ===================

function ozelyaz(P)
{
var mesaj = P.sesId ? sesMesajHTML(P) : smilekont(P.msj);
if(P.nrnk !="" && strInt(P.nrnk)>0)
{
P.nrnk = "NickRenk"+P.nrnk;
}
else
{
if(strInt(P.yetki)>0)
{
var pd = mydata.adminduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.yetki)});
if(pd)P.nrnk  = pd.grn;
}
if(strInt(P.prem)>0)
{
var pd = mydata.premduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.prem)});
if(pd)P.nrnk  = pd.grn;
}
}
if(P.yrnk !="" && strInt(P.yrnk)>0)
{
P.yrnk = "YaziRenk"+P.yrnk  	
}
else
{
if(strInt(P.yetki)>0)
{
var pd = mydata.adminduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.yetki)});
if(pd)P.yrnk  = pd.grn;
}
if(strInt(P.prem)>0)
{
var pd = mydata.premduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.prem)});
if(pd)P.yrnk  = pd.grn;
}
}
var nick = P.kull;
if(P.kull==mydata.kull) nick= P.kull2;
var html = '<div class="RenkNickMesajSatiriOzel Yazilar OrtaFont">';
if(window.AyarOzelMesajSaatGoster)
{
var zaman = 0;
if("undefined" !== typeof P.zaman && null != P.zaman)zaman = P.zaman;//zaman = new Date(zaman).toLocaleString();
var mtime = mzaman(zaman);	
html+= '<span class="yaziic">['+mtime+'] </span>';
}
html+= '<span class="yaziic">&lt;</span>';
html+= '<span id="nickID" class="'+P.nrnk+' YazilarNck yaziic">'+nduzelt(P.kull)+'</span>';
html+= '<span class="yaziic">&gt;</span><span id="yaziID" class="'+P.yrnk+' YazilarNck yaziic">&nbsp;'+ mesaj+'</span>';
html+= '</div>';
$(mydata.pencere["private"+nick]).find("#OzelYaziTahtasi").append(html);
ozelscrl(nick);  
try{
if(!mydata.tablar["private"+nick].hasClass("tabAktif"))
{
mydata.tablar["private"+nick].addClass("tabYeniVeri");
if(mydata.lobidata.ses=="0")
{
document.getElementById("sesMesaj").play();
}
}
}
catch(e){}
}

function adminyaz(P)
{
var ses122 = aodaSesHTML122(P.mesaj);
var mesaj = ses122 !== null ? ses122 : smilekont(P.mesaj);
if(P.nrnk !="" && strInt(P.nrnk)>0)
{
P.nrnk = "NickRenk"+P.nrnk;
}
else
{
if(strInt(P.yetki)>0)
{
var pd = mydata.adminduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.yetki)});
if(pd)P.nrnk  = pd.grn;
}
if(strInt(P.prem)>0)
{
var pd = mydata.premduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.prem)});
if(pd)P.nrnk  = pd.grn;
}
}
if(P.yrnk !="" && strInt(P.yrnk)>0)
{
P.yrnk = "YaziRenk"+P.yrnk  	
}
else
{
if(strInt(P.yetki)>0)
{
var pd = mydata.adminduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.yetki)});
if(pd)P.yrnk  = pd.grn;
}
if(strInt(P.prem)>0)
{
var pd = mydata.premduzeyleri.find(function(s){return strInt(s.duzey) ==  strInt(P.prem)});
if(pd)P.yrnk  = pd.grn;
}
}
var nick = P.kim;

var html = '<div class="RenkNickMesajSatiriOzel Yazilar OrtaFont OdaText sonid'+P.id+'" >';
var zaman = 0;
if("undefined" !== typeof P.zaman && null != P.zaman)zaman = P.zaman;
var mtime = mzaman(zaman);	
html+= '<span class="yaziic FontK">['+mtime+'] </span>';
html+= '<span class="yaziic">&lt;</span>';
html+= '<span id="nickID" class="'+P.nrnk+' YazilarNck yaziic">'+nduzelt(P.kim)+'</span>';
html+= '<span class="yaziic">&gt;</span><span id="yaziID" class="'+P.yrnk+' YazilarNck yaziic">&nbsp;'+ mesaj+'</span>';
html+= '</div>';
html = $(html);
html.find("#nickID").on("click",function(){
html.addClass("SeciliMesaj");
anickmenu(P.kim,P.odano,P.id);
});

$(mydata.pencere["admin"+P.odano]).find("#OzelYaziTahtasi").append(html);
}

function medyayukle() {
    medyasayi = 1;
    $("#splash").addClass("show");
    $("#splash").find('#icerik').html('');
    var bodyses = $('#Mtr897');
    var bodyresim = $('#Mtr896');
    bodyses.empty();
    bodyresim.empty();
    
    var ResYuk = [];
    for (var i = 1; i < 53; i++) {
        ResYuk.push('res/okey/t' + i + '.png');
    }
    ResYuk.push('res/okey/tsahte.png');
    ResYuk.push('res/okey/tarka.png');
    ResYuk.push('res/okey/tbos.png');
    ResYuk.push('res/okey/tokey.png');
    ResYuk.push('res/okey/IstakaSol.png');
    ResYuk.push('res/okey/IstakaSag.png');
    ResYuk.push('res/okey/IstakaAlt.png');
    ResYuk.push('res/okey/IstakaOrta1.png');
    ResYuk.push('res/okey/IstakaOrta2.png');
    ResYuk.push('res/avatarsaydam.png');
    ResYuk.push('res/okey/masa_icon_dizcift.png');
    ResYuk.push('res/oyun/icon_izle.png');
    ResYuk.push('res/okey/masa_icon_diz.png');
    ResYuk.push('res/okey/masa_icon_ciftegit.png');
    ResYuk.push('res/okey/masa_icon_turdon.png');
    ResYuk.push('res/oyun/icon_temizle.png');
    ResYuk.push('res/oyun/icon_gonder.png');
    ResYuk.push('res/oyun/icon_puan.png');
    ResYuk.push('res/oyun/icon_susmus.png');
    ResYuk.push('res/oyun/lobi_icon_nicktab.png');
    ResYuk.push('res/oyun/icon_gonder.png');
    ResYuk.push('res/oyun/lobi_icon_nicklersag.png');
    ResYuk.push('res/oyun/resupload.png');
    ResYuk.push('res/oyun/PC.svg');
    ResYuk.push('res/oyun/Telefon.svg');
    ResYuk.push('res/oyun/App.png');
    ResYuk.push('res/robot.svg');

    for (var E = 1; E < 9; E++) {
        ResYuk.push('res/oyun/iyetki0' + E + '.png');
        ResYuk.push('res/oyun/iyetkiop0' + E + '.png');
    }
    ResYuk.push('res/oyun/iprem01.png');
    ResYuk.push('res/oyun/iprem01.png');
    ResYuk.push('res/oyun/ikull.png');
    ResYuk.push('res/oyun/ikullop.png');
  

for (var k = 0; k < 52; k++) {
    var tsk = "ka";
    if (k > 12) tsk = "ku";
    if (k > 25) tsk = "ma";
    if (k > 38) tsk = "si";
    Kkartlar[k] = tsk + strC((k % 13) + 1);
}
Kkartlar.forEach(function(kart) {
    var img = new Image();
    ResYuk.push('resx/kart52/' + kart + '.png');
    
});

['arkakirmizi','arkamavi','IcoKaro','IcoKupa','IcoMaca','IcoSinek'].forEach(function(name){
     ResYuk.push('resx/kart52/' + name + '.png');
    
});


  
    if (window.AyarIsmarlaListe) {
        $.each(window.AyarIsmarlaListe, function(index) {
            var imga = window.AyarIsmarlaListe[index][3];
            if (imga) ResYuk.push(imga);
        });
    }
/*
    if (window.AyarSmileyListe) {
        $.each(window.AyarSmileyListe, function(index) {
            var imga = window.AyarSmileyListe[index][1];
        //    if (imga) ResYuk.push(imga);
        });
    }
*/
    medya = ResYuk.length;
    function tekliResimYukle(imgUrl, index, retryCount) {
        retryCount = retryCount || 0;
        var ResD = new Image();
        ResD.id = 'Mtr1' + index;

        ResD.onload = function() {
            ResD.onload = null;
            ResD.onerror = null;
            preloadedImages.push(ResD);
            bodyresim.append(ResD);
            medyasay(ResD);
        };

        ResD.onerror = function() {
            ResD.onload = null;
            ResD.onerror = null;
                medyaerror(ResD);
        };

        ResD.src = baseUrlA + imgUrl + "?ver=" + Mtrv97;
    }

    for (var E = 0; E < ResYuk.length; E++) {
        tekliResimYukle(ResYuk[E], E);
    }
	
		
	
    bodyses.append('<audio autobuffer="" id="sesKaybetti" src="' + baseUrlA + 'res/ses/kaybetti.mp3"></audio>');
    bodyses.append('<audio autobuffer="" id="sesMesaj" src="' + baseUrlA + 'res/ses/mesaj.mp3"></audio>');
    bodyses.append('<audio autobuffer="" id="sesBildirim" src="' + baseUrlA + 'res/ses/bildirim.mp3"></audio>');
    bodyses.append('<audio autobuffer="" id="sesSiraSizde" src="' + baseUrlA + 'res/ses/sirasizde.mp3"></audio>');
    bodyses.append('<audio autobuffer="" id="sesSure15" src="' + baseUrlA + 'res/ses/sure15.mp3"></audio>');
    bodyses.append('<audio autobuffer="" id="sesDavetGelen" src="' + baseUrlA + 'res/ses/davetgelen.mp3"></audio>');
    bodyses.append('<audio autobuffer="" id="sesTasAl" src="' + baseUrlA + 'res/ses/tasal.mp3"></audio>');
    bodyses.append('<audio autobuffer="" id="sesTasAt" src="' + baseUrlA + 'res/ses/tasat.mp3"></audio>');
    bodyses.append('<audio autobuffer="" id="sesTasCek" src="' + baseUrlA + 'res/ses/tascek.mp3"></audio>');
    bodyses.append('<audio autobuffer="" id="sesDuelloBasla" src="' + baseUrlA + 'res/ses/duello.mp3"></audio>');
    bodyses.append('<audio autobuffer="" id="sesArkadasOnline" src="' + baseUrlA + 'res/ses/arkonline.mp3"></audio>');
    bodyses.append('<audio autobuffer="" id="sesTasTers" src="' + baseUrlA + 'res/ses/tasters.mp3"></audio>');
    bodyses.append('<audio id="sesRadyoCnt" preload="none"></audio>');
    bodyses.append('<iframe width=100px height=20px class="FGenY33 butonText defButon" id="sislem"></iframe>');
	
var bodyicon = $('#Mtr675');	
if (window.AyarSmileyListe) {
        $.each(window.AyarSmileyListe, function(index) {
            var imga = window.AyarSmileyListe[index][1];
			if(imga)bodyicon.append("<img src='" + baseUrlA + imga + "?ver=" + Mtrv97 + "'>");
        });
    }	
	
	
	
}

var bsec = '<div class="bansec">';
bsec += '<div style="margin-top: 10px; margin-bottom: 4px;" class="FGenY">Se�enekler:</div><div style="clear: both;"></div><div class="FGenY" style="margin-top: 5px; margin-bottom: 2px;"><label class="Hand"><input type="checkbox" class="OrtaFont" name="nickban" id="nickban"> Nick Banla</label></div>';
bsec += '<div class="FGenY" style="margin-top: 5px; margin-bottom: 2px;"><label class="Hand"><input type="checkbox" class="OrtaFont" name="ipban" id="ipban"> IP Banla</label></div><div style="clear: both;"></div>';
bsec += '<div class="FGenY" style="margin-top: 5px; margin-bottom: 2px;"><label class="Hand"><input type="checkbox" class="OrtaFont" name="cihazban" id="cihazban"> Cihaz Banla</label></div><div style="clear: both;"></div>';
bsec += '</div>';

function medyasay(gelen) {
    medyasayi++;
    var yuzde = (medyasayi / medya) * 100;
    yuzde = strInt(yuzde);
    
    if (window.hata != 1) {
        $("#splash").find(".progress-bar").attr("style", "width: " + Math.floor(yuzde) + "%");
        $("#splash").find(".progress-bar").html("%" + Math.floor(yuzde));
    }
    if (medyasayi == medya) {
        $("#splash").removeClass("show");
        OyB();
        var stml = "<style>";
        if (window.AyarSmileyListe) {
            $.each(window.AyarSmileyListe, function(index) {
                var imga = window.AyarSmileyListe[index][1];
                var url = baseUrlA + imga + "?ver=" + Mtrv97;
                stml += ".MtrS-" + index + " {background-image:url(" + url + ");background-size: 90% 90%;background-repeat: no-repeat;}";
            });
        }
        stml += "</style>";
        $("head").append(stml);

        const selectorsToPreload = [
            '.Mtr621',
            '.Mtr622',
            '.Mtr62Tekil',
            '.Mtr62Kirmizi',
            '#MasaIcerikDiv'
        ];
        
        preloadBackgroundImagesForSelectors(selectorsToPreload);
    }
}

function medyaerror(e) {
    window.hata = 1;
    console.warn("Y�klenemedi : " + e.src);
    $("#splash").find('#icerik').html(e.src + '<br>Medya Y�klenemedi<br>Sayfa 5 saniye i�inde Yeniden Y�klenecek<br>');
    
    if (window.document.execCommand) {
        try { window.document.execCommand('Stop'); } catch(err) {}
    }
 
    setTimeout(function() { location.reload(); }, 5000);
    return !0;
}
	
var Nrenkdegis = function(){
	   var id, nick = mydata.kull;
	    var renk = $('#DlgInpNickRenk option:selected').attr("class");
		id = document.getElementById('nickden');
		id.innerHTML = '<span style="word-break: break-all;word-wrap: break-word;font-weight: bold;"><</span><span class="'+renk+'">'+nick+'</span><span style="word-break: break-all;word-wrap: break-word;font-weight: bold;">></span>';
}
var Yrenkdegis = function(){
	var id;
	var renk = $('#DlgInpYaziRenk option:selected').attr("class");
		id = document.getElementById('yaziden');
		id.innerHTML = '<span class="'+renk+'" id="yazi">Deneme Yaz�s�d�r.</span>';
}
var Mgorseldegis = function(){
var gors = $('#modaliconmasa').find("#DlgInpMasaGorsel").val();
if(gors =="-1")
{
$('#modaliconmasa').find("#masaden").attr("src","");
$('#modaliconmasa').find("#masaden").addClass("Gizli");	
}
else
{
var g = window.AyarMasaNumaraResimListe[gors][1];	
$('#modaliconmasa').find("#masaden").attr("src",g);	
$('#modaliconmasa').find("#masaden").removeClass("Gizli");		
}

	
}

function banp(tikuser)
{
$("#modalInputSureli").addClass("show");
$("#modalInputSureli").find("#modalbaslik").html(tikuser+" - Yasakla (Ban - S�reli)");
$("#modalInputSureli").find("#DlgButonKapat, #DlgButonIptal").off("click");
dpicker($("#modalInputSureli").find("#DlgInputSureTarih"));
timepicker($("#modalInputSureli").find("#DlgInputSureSaat"));
$("#modalInputSureli").find("#DlgInputSureStr").val("");
$("#modalInputSureli").find("#DlgInputDiv").html("Sebep:");
var dty = (new Date().getTime()/1E3);
$("#modalInputSureli").find("#DlgInputSureTarih").val(btarihcevir(dty));
$("#modalInputSureli").find("#DlgInputSureSaat").val(bsaatcevir(dty+3600));
$("#modalInputSureli").find("form").append(bsec);
$("#modalInputSureli").find("#nickban").prop("checked",true);
$("#modalInputSureli").find("#nickban").attr("disabled","disabled");
$("#modalInputSureli").find("#DlgButonKapat, #DlgButonIptal").on("click",function(){
$("#modalInputSureli").removeClass("show");$("#modalInputSureli").find(".bansec").remove();});
$("#modalInputSureli").find("#DlgButonTamam").off("click");
$("#modalInputSureli").find("#DlgButonTamam").on("click",function(){
var S = $("#modalInputSureli").find("#DlgInputSureStr").val();
var D = $("#modalInputSureli").find("#DlgInputSureTarih").val();
var Nb = 0,IPban=0,Cban=0;
if($("#modalInputSureli").find("#nickban").length>0) Nb = ($("#modalInputSureli").find("#nickban").prop("checked")== true)?1:0;
if($("#modalInputSureli").find("#ipban").length>0)IPban = ($("#modalInputSureli").find("#ipban").prop("checked")== true)?1:0;
if($("#modalInputSureli").find("#cihazban").length>0)Cban = ($("#modalInputSureli").find("#cihazban").prop("checked")== true)?1:0;
if(Nb==0 && IPban == 0 && Cban == 0)
{
dialoguyari("En az bir ban se�ene�i belirtiniz","Hata",null);
return;	
}
D1 = D.split(".");
D = D1[2]+"-"+D1[1]+"-"+D1[0]; 
var T = $("#modalInputSureli").find("#DlgInputSureSaat").val();
var DT = D+" "+T;
var st = (new Date(DT).getTime()/1E3);
if(S=="")
{
dialoguyari("L�tfen Sebep belirtiniz","Hata",function(){$("#modalInputSureli").find("#DlgInputSureStr").focus()});
return;
}
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"BANATISLEM"},{"prm":"EKLE"},{"prm":tikuser},{"prm":S},{"prm":st},{"prm":Nb},{"prm":IPban},{"prm":Cban}]}));
$("#modalInputSureli").find(".bansec").remove();
$("#modalInputSureli").removeClass("show");
});	
}
function banps(tikuser)
{
dialoginput(tikuser+" - S�resiz Banla","Sebep",function(S){
if(S=="")
{
dialoguyari("L�tfen sebep belirtiniz","Hata",function(){$("#modalInput").find("#DlgInputStr").focus()});
return;
}
var Nb = 0,IPban=0,Cban=0;
if($("#modalInput").find("#nickban").length>0) Nb = ($("#modalInput").find("#nickban").prop("checked")== true)?1:0;
if($("#modalInput").find("#ipban").length>0)IPban = ($("#modalInput").find("#ipban").prop("checked")== true)?1:0;
if($("#modalInput").find("#cihazban").length>0)Cban = ($("#modalInput").find("#cihazban").prop("checked")== true)?1:0;
if(Nb==0 && IPban == 0 && Cban == 0)
{
dialoguyari("En az bir ban se�ene�i belirtiniz","Hata",null);
return;	
}
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"BANATISLEM"},{"prm":"EKLE"},{"prm":tikuser},{"prm":S},{"prm":"0"},{"prm":Nb},{"prm":IPban},{"prm":Cban}]}));	
$("#modalInput").find(".bansec").remove();
$("#modalInput").removeClass("show");
});
$("#modalInput").find(".bansec").remove();
$("#modalInput").find("form").append(bsec);
$("#modalInput").find("#nickban").prop("checked",true);
$("#modalInput").find("#nickban").attr("disabled","disabled");
}
function ntarihcevir(gelen)
{
var gnzaman = gelen;
var msgl = gnzaman*1E3;
var dt = new Date(msgl);	
var smonth =  (dt.getMonth());
var sday = dt.getDate();
var monthNames = new Array("Oca", "�ub", "Mar", "Nis", "May", "Haz", "Tem", "A�us", "Eyl", "Eki", "Kas", "Ara");
if(sday<10) {sday = "0"+sday;}
return  sday+ " "+monthNames[smonth]+" "+dt.getFullYear()+ " "+ dt.toLocaleTimeString();
}
function btarihcevir(gelen)
{
var gnzaman = gelen;
var msgl = gnzaman*1E3;
var dt = new Date(msgl);	
var smonth =  (dt.getMonth()+1);
var sday = dt.getDate();
if(smonth<10) {smonth = "0"+smonth;}
if(sday<10) {sday = "0"+sday;}
return  sday+ "."+smonth+"."+dt.getFullYear();
}
function bsaatcevir(gelen)
{
var gnzaman = gelen;
var msgl = gnzaman*1E3;
var dt = new Date(msgl);	
var shours =  (dt.getHours());
var sminite = dt.getMinutes();
if(sminite<10) {sminite = "0"+sminite;}
if(shours<10) {shours = "0"+shours;}
return  shours+ ":"+sminite;
}
function dpicker(D)
{
if(D.hasClass("hasDatepicker"))return;	
D.datepicker({
changeMonth: !0,
changeYear: !0,
showButtonPanel: !1,
showOtherMonths: !0,
selectOtherMonths: !0,
closeText: "kapat",
prevText: "&#x3C;geri",
nextText: "ileri&#x3e",
currentText: "bug�n",
monthNames: ["Ocak", "�ubat", "Mart", "Nisan", "May�s", "Haziran", "Temmuz", "A�ustos", "Eyl�l", "Ekim", "Kas�m", "Aral�k"],
monthNamesShort: ["Oca", "�ub", "Mar", "Nis", "May", "Haz", "Tem", "A�u", "Eyl", "Eki", "Kas", "Ara"],
dayNames: ["Pazar","Pazartesi", "Sal�", "�ar�amba", "Per�embe", "Cuma", "Cumartesi"],
dayNamesShort: ["Pa","Pt", "Sa", "�a", "Pe", "Cu", "Ct"],
dayNamesMin: ["Pa","Pt", "Sa", "�a", "Pe", "Cu", "Ct"],
weekHeader: "Hf",
dateFormat: "dd.mm.yy",
firstDay: 1,
isRTL: !1,
showMonthAfterYear: !1,
yearSuffix: "",
minDate: 0
});	
}
function timepicker(D) {
if(D.hasClass("hasDatepicker"))return;	
D.timepicker({
timeOnlyTitle: "Saat Se�iniz",
timeText: "Zaman",
hourText: "Saat",
minuteText: "Dakika",
secondText: "Saniye",
millisecText: "Milisaniye",
microsecText: "Mikrosaniye",
timezoneText: "Zaman Dilimi",
currentText: "Zaman� al",
closeText: "Tamam",
timeFormat: "HH:mm",
timeSuffix: "",
amNames: ["AM", "�"],
pmNames: ["PM", "S"],
isRTL: !1,
showButtonPanel: !1,
showHour: !0,
showMinute: !0,
showSecond: !1,
showMillisec: !1,
showMicrosec: !1,
showTimezone: !1,
showTime: !0
})
}
function ResGonder(hedef,target)
{
var rutext="";
var ResS = 	$("#gifsendmodal");
ResS.addClass("show");	
ResS.find("#resvalue").html(rutext);
ResS.find("#ressec").val("Resim Se�");
ResS.find("#hedef").val(hedef);
ResS.find("#target").val(target);
}
function mzaman(gelen)
{
mtime="";	
if(gelen==0)
{
var date = new Date();	
}
else
{
var date = new Date(gelen);
}
var datem = new Date();
var hours = date.getHours();
var minutes = date.getMinutes();
var month = date.getMonth();
var monthNames = ["Oca", "�ub", "Mar", "Nis", "May", "Haz","Tem", "A�u", "Eyl", "Eki", "Kas", "Ara"];
hours = hours < 10 ? '0'+hours : hours;
minutes = minutes < 10 ? '0'+minutes : minutes;
var strTime = hours+':'+minutes;
month =monthNames[month]; 
var tarih =  date.getDate()+" "+month;
if(date.getDate() != datem.getDate())
{
strTime = tarih+" "+strTime;	
}
return strTime;	
}
window.RadyoCal = function() {
	try{
window.radyo.src=Radyo_SonURL;
window.radyo.load();
rply = function()
{
var prms = window.radyo.play();
prms.then(function () {
if(cversiyon == "95"){mydata.clk = 1;location.href="SkyURdyDrm?B=2";}
if(cversiyon=="96" && mydata.bagli==true)
{
mydata.clk = 1;
try{
mtrapservice.appdrm(2);	
}
catch(e){}	
}
$("#RadioPlayer").find("#baslat").hide();
$("#RadioPlayer").find("#durdur").show();	
$(document).trigger("EvtRadyoBasladi");
}).catch(function (reason) {
setTimeout(function(){rply()},3000);
});   
}
rply();
if("undefined" !== typeof interval)clearInterval(interval);
caliyor();
	interval = setInterval(caliyor, 30000);
	}
catch(e){}
}
window.RadyoDur = function() {
if(cversiyon == "95"){mydata.clk = 1;	location.href="SkyURdyDrm?B=1";}
if(cversiyon=="96" && mydata.bagli==true)
{
mydata.clk = 1;
try{
mtrapservice.appdrm(1);	
}
catch(e){}	
}
$("#RadioPlayer").find("#durdur").hide();
$("#RadioPlayer").find("#baslat").show();
$(document).trigger("EvtRadyoDurdu");
window.radyo.pause();
window.radyo.src="";
}
window.RadyoSesAyarla = function(C) {
ses=(C/100);
window.radyo.volume=ses;
};		
$.fn.hasOverflow = function() {
    var $this = $(this);
    var $children = $this.find('*');
    var len = $children.length;
    if (len) {
        var maxWidth = 0;
        var maxHeight = 0
        $children.map(function(){
            maxWidth = Math.max(maxWidth, $(this).outerWidth(true));
            maxHeight = Math.max(maxHeight, $(this).outerHeight(true));
        });
        return maxWidth > $this.width() || maxHeight > $this.height();
    }
    return false;
};
window.FBLogin = function(B, y, J) {
$("#gecismodal").removeClass("show");
var data = "Komut=FACEGIR&gvn="+B+"&userid="+y+"&usertoken="+J;
veriall(data,faceff) 
};
window.DialogGoster = function(gelen,pos=null,neg=null) {
$("#extramodal").addClass("show");
$("#extramodal").find("#modalbaslik").html(gelen.baslik);
$("#extramodal").find("#description").html(gelen.icerik);
$("#extramodal").find("#DlgButonNegatif").addClass("Gizli");
$("#extramodal").find("#DlgButonPozitif").addClass("Gizli");
$("#extramodal").find("#DlgButonKapat,#DlgButonPozitif,#DlgButonNegatif").off("click");
$("#extramodal").find("#DlgButonKapat").on("click",function()
{
$("#extramodal").removeClass("show");
$("#extramodal .SDlgOrtakIc").removeAttr("style");	
$("#extramodal").find(".SDlgOrtakIc").attr("class","SDlgOrtakIc SDlgBeyaz");
});
if(pos!=null)
{
$("#extramodal").find("#DlgButonlarDiv").removeClass("Gizli");
$("#extramodal").find("#DlgButonPozitif").removeClass("Gizli");
$("#extramodal").find("#DlgButonPozitif").text(pos.yazi);
$("#extramodal").find("#DlgButonPozitif").on("click",function()
{
if(pos.islev())
{
$("#extramodal").find("#DlgButonKapat").click();	
}
});
}
if(neg!=null)
{
$("#extramodal").find("#DlgButonlarDiv").removeClass("Gizli");
$("#extramodal").find("#DlgButonNegatif").removeClass("Gizli");
$("#extramodal").find("#DlgButonNegatif").text(neg.yazi);
$("#extramodal").find("#DlgButonNegatif").on("click",function()
{
if(neg.islev())
{
$("#extramodal").find("#DlgButonKapat").click();	
}
});
}
};
var kodd = function(e){$("div.Mtr24").css("background-image", "url("+e+")"); };
window.Onayla = function(){};
window.KodAl = function(a,b){

veriall("Komut=KODAL",function(J)
{
if(J.x[0].k=="HATA")
{    
b(J.x[0].k,"",J.x[0].s) ; 
return false;    
}   
if(J.x[0].k=="TAMAM")
{    
kodd(J.x[0].s);
var msid = J.x[0].m;
if(msid !== "") setCookie("sid",msid,3600);
}
}
);
};
window.KodDegis = function(c,a,b){
veriall("Komut=KODDEGIS",function(J)
{
if(J.x[0].k=="HATA")
{    
b(J.x[0].k,"",J.x[0].s) ; 
return false;    
}   
if(J.x[0].k=="TAMAM")
{    
kodd(J.x[0].s);
var msid = J.x[0].m;
if(msid !== "") setCookie("sid",msid,3600);
}
})
};
window.SifreUnut = function(e,y,h,t){
var frm =	$(y);	
var gkull = frm.find("#kull").val().trim();
var gmail = frm.find("#mail").val().trim();
var ggvn = frm.find("#gvn").val().trim();
if(gkull==="")
{
h("HATA","1","Nick Girmemi�siniz");	
return false;    
}
if(gmail==="")
{
h("HATA","1","Mail Adresi Girmemi�siniz");
return false;    
}
if(!validateEmail(gmail))
{
h("HATA","1","Ge�erli Bir Mail Adresinizi Giriniz");
return false;    
}
if(ggvn==="")
{
h("HATA","1","G�venlik Kodu Girmemi�siniz");
return false;    
}
var data = "Komut=UNUTTUM&kull="+gkull+"&gvn="+ggvn+"&mail="+gmail;
veriall(data,function(J){
if(J.x[0].k=="HATA")
{
h("HATA","1",J.x[0].s) ;
return false;
}
if(J.x[0].k=="UYARI")
{
h("HATA","1",J.x[0].s) ;
return false;
}
if(J.x[0].k=="TAMAM")
{
t();
}	
}) 	
};
window.SifreUnut2 = function(){};
window.KayitYap = function(e,y,h,t){
var frm =	$(y);	
var gkull = frm.find("#kull").val().trim();
var gpass = frm.find("#sifre").val().trim();
var gpass1 = frm.find("#sifret").val().trim();
var gmail = frm.find("#mail").val().trim();
var ggvn = frm.find("#gvn").val().trim();
var gcins = frm.find("#cinsiyet").val();
var gulke = frm.find("#ulke").val();
if(gkull==="")
{
h("HATA","1","Nick Girmemi�siniz");	
return false;    
}
if(gmail==="")
{
h("HATA","1","Mail Adresi Girmemi�siniz");
return false;    
}
if(!validateEmail(gmail))
{
h("HATA","1","Ge�erli Bir Mail Adresinizi Giriniz");
return false;    
}
if(gpass==="")
{
h("HATA","1","�ifre Girmemi�siniz");
return false;    
}
if(gpass !== gpass1)
{
h("HATA","1","�ifreler Ayn� De�il");
return false;    
}
if(gcins === "0")
{
h("HATA","1","Cinsiyet Belirleyin");	
return false;    
}
if(ggvn==="")
{
h("HATA","1","G�venlik Kodu Girmemi�siniz");
return false;    
}
var data = "&ad=-&soyad=-&sehir=-&dogumgun=-&dogumay=-&dogumyil=-";
data = "Komut=KAYIT&kull="+gkull+"&sifre="+gpass+"&gvn="+ggvn+"&cinsiyet="+gcins+"&ulke="+gulke+"&mail="+gmail+data;
veriall(data,function(J){
if(J.x[0].k=="HATA")
{
h("HATA","1",J.x[0].s) ;
return false;
}
if(J.x[0].k=="UYARI")
{
h("HATA","1",J.x[0].s) ;
return false;
}
if(J.x[0].k=="TAMAM")
{
t();
}	
})
} 	
window.GirisYap = function(e,y,h,t)
{
var frm =	$(y);
var gkull = frm.find("#kull").val().trim();
var gpass = frm.find("#sifre").val();
var ggvn = frm.find("#gvn").val();
var BeniHatirla = ($(frm).find("#BeniHatirla").prop("checked")== true)?1:0;
if(gkull==="")
{
h("HATA","1","Nick Girmemi�siniz") ; 
return false;    
}
if(gpass==="")
{
h("HATA","1","�ifre Girmemi�siniz") ;
return false;    
}
if(ggvn==="")
{
h("HATA","1","G�venlik kodu Girmemi�siniz") ;
return false;    
}
var data = "Komut=GIRIS&kull="+gkull+"&sifre="+gpass+"&gvn="+ggvn+"&BeniHatirla="+BeniHatirla;
veriall(data,function(J){
if(J.x[0].k=="HATA")
{
h("HATA","1",J.x[0].s) ;
return false;
}
if(J.x[0].k=="UYARI")
{
h("HATA","1",J.x[0].s) ;
return false;
}
if(J.x[0].k=="TAMAM")
{
t();
}	
}) 	
};
window.Askida = function(){};
window.MisafirGir = function(e,y,h,t){
var frm =	$(y);
var ggvn = frm.find("#gvn").val();	
var gcins = "0";
gcins = frm.find("input[name=cinsiyet]:checked").val();	
var data = "Komut=MISAFIRGIR&cinsiyet="+gcins+"&gvn="+ggvn;
veriall(data,function(J){
if(J.x[0].k=="HATA")
{
h("HATA","1",J.x[0].s) ;
return false;
}
if(J.x[0].k=="UYARI")
{
h("HATA","1",J.x[0].s) ;
return false;
}
if(J.x[0].k=="TAMAM")
{
t();
}	
}) 	
};
window.KapatmaUygula = function(){};
window.OdaListesi = function(){};
window.ResimBagla = function(y){kodd = y};
window.CikisEvent = function(B) {
};
window.SiteBasla = function(){};
window.FacebookGir = function(e,y,h,t){
var frm =	$(y);
var yi = frm.find("#userid").val();
var J = frm.find("#usertoken").val();
var B = frm.find("#gvn").val();
var data = "Komut=FACEGIR&gvn="+B+"&userid="+yi+"&usertoken="+J;
veriall(data,function(J)
{
if(J.x[0].k=="HATA" || J.x[0].k=="UYARI")
{
h("HATA","1",J.x[0].s);
return false;
}
t();	
}
) 	
};
window.FacebookF1 = function(){if(FacebookAppId !=  "0"){return 1} else {return 0} };
window.FacebookF2 = function(a,y){
var fbc = function(fbg)
{
if(fbg==0)
{
y("Facebook giri�i yap�lamad� Daha sonra tekrar deneyin.");	
return;	
}
a(fbg.authResponse.userID,fbg.authResponse.accessToken);	
}
Fblogin(fbc);	
};
	
function engelles(u)
{
if(mydata.engelist.filter(function(s){return s.kim == u}).length>0)
{
dialogonay(u+" kullan�c�s�n� Engelini Kald�rmak istedi�inize Emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"ENGELSIL"},{"prm":u}]}));	
});	
}
else
{
var engelSoru = "<b>" + u + "</b> kullan�c�s� �zelden engellenecektir.<br>Ek se�enekler se�ebilirsiniz:<br><br>";
engelSoru += "<div style='text-align:left; padding-left:15px;'>";
engelSoru += "<label style='display:block; margin-bottom:8px; color:#555;'>";
engelSoru += "<input type='checkbox' checked disabled> �zel Mesajlar� Engelle (Sabit)</label>";
engelSoru += "<label style='display:block; margin-bottom:8px; cursor:pointer;'>";
engelSoru += "<input type='checkbox' id='chk_lobi'> Lobide yazd�klar�n� g�sterme</label>";
engelSoru += "<label style='display:block; cursor:pointer;'>";
engelSoru += "<input type='checkbox' id='chk_gif'>Lobide att��� GIF'leri g�sterme</label>";
engelSoru += "</div>";
dialogonay(engelSoru, "Engelleme Detaylar�", function(){
    var lobiDurum = document.getElementById('chk_lobi').checked ? 1 : 0;
    var gifDurum = document.getElementById('chk_gif').checked ? 1 : 0;
    ws.send(jsy({
        "proto": "Mtr697", 
        "veri": [
            {"prm":"USER"},
            {"prm":"ENGELLE"},
            {"prm":u},
            {"prm":lobiDurum},
            {"prm":gifDurum}  
        ]
    }));	
});
}
}
function frendliste()
{
if(mydata.frendlist.length<1)
{
$("#modalengellist").removeClass("show");
dialoguyari("Arkada� listesi bo�.","Bilgi",null);	
return;	
}
var mdiv= $("#modalengellist");
mdiv.addClass("show");
mdiv.find("#modalbaslik").html("Arkada� Listeniz");
mdiv.find("#DlgButonKapat, #DlgButonIptal").off("click");
mdiv.find("#DlgButonKapat, #DlgButonIptal").on("click",function(){mdiv.removeClass("show");});
mdiv.find("#EngelNickler").empty();
for(endi = 0; endi < mydata.frendlist.length; endi++)
{
var html = '<div id="ozellikler" class="Nickler ozellikler';
if(endi==0)html+= ' SeciliNick';
html+= '" style="border:1px solid black;border-radius: 6px;"><div id="nick" style="display: none;">'+mydata.frendlist[endi].kim+'</div><div id="SalonNickListeNickStr">'+mydata.frendlist[endi].kim+'</div></div>';
mdiv.find("#EngelNickler").append(html);
}
mdiv.find("#EngelNickler > .Nickler").off("click");
mdiv.find("#EngelNickler > .Nickler").on("click",function(){
mdiv.find("#EngelNickler").find(".SeciliNick").removeClass("SeciliNick");
$(this).addClass("SeciliNick");	
});
mdiv.find("#DlgButonTamam").off("click");
mdiv.find("#DlgButonTamam").on("click",function(){
var nick = mdiv.find("#EngelNickler").find(".SeciliNick").find("#nick").html();
dialogonay(nick+" kullan�c�s� Arkada�l�ktan silinecek Emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"FRENDDEL"},{"prm":nick}]}));	
mdiv.find("#EngelNickler").find(".SeciliNick").remove();
});	
});	
}
function sikayetet(u)
{
if(mydata.gitip == 1)
{
dialoguyari("Misafirken �ikayet edemezsiniz, L�tfen kay�t olunuz.","Hata",null);
return;	
}	
if(u==mydata.kull)
{
dialoguyari("Kendinizi �ikayet edemezsiniz.","Hata",null);
return;	
}	
dialogonay(u+" kullan�c�s� Hakk�nda �ikayet olu�turulacak Emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"SIKAYETUSER"},{"prm":u}]}));
dialoguyari("�ikayet Y�netime �letildi","Tamam",null);
});		
}
function engellist()
{
if(mydata.engelist.length<1)
{
$("#modalengellist").removeClass("show");
dialoguyari("Engel listesi bo�.","Bilgi",null);	
return;	
}
var mdiv= $("#modalengellist");
mdiv.addClass("show");
mdiv.find("#modalbaslik").html("Engel Listeniz");
mdiv.find("#DlgButonKapat, #DlgButonIptal").off("click");
mdiv.find("#DlgButonKapat, #DlgButonIptal").on("click",function(){mdiv.removeClass("show");});
mdiv.find("#EngelNickler").empty();
for(endi = 0; endi < mydata.engelist.length; endi++)
{
var html = '<div id="ozellikler" class="Nickler ozellikler';
if(endi==0)html+= ' SeciliNick';
html+= '" style="border:1px solid black;border-radius: 6px;"><div id="nick" style="display: none;">'+mydata.engelist[endi].kim+'</div><div id="SalonNickListeNickStr">'+mydata.engelist[endi].kim+'</div></div>';
mdiv.find("#EngelNickler").append(html);
}
mdiv.find("#EngelNickler > .Nickler").off("click");
mdiv.find("#EngelNickler > .Nickler").on("click",function(){
mdiv.find("#EngelNickler").find(".SeciliNick").removeClass("SeciliNick");
$(this).addClass("SeciliNick");	
});
mdiv.find("#DlgButonTamam").off("click");
mdiv.find("#DlgButonTamam").on("click",function(){
var nick = mdiv.find("#EngelNickler").find(".SeciliNick").find("#nick").html();
dialogonay(nick+" kullan�c�s�n� Engelini Kald�rmak istedi�inize Emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"ENGELSIL"},{"prm":nick}]}));	
mdiv.find("#EngelNickler").find(".SeciliNick").remove();
});
});	
}
function frendadd(u)
{
if(mydata.gitip == 1)
{
dialoguyari("Misafirken arkada� ekleyemezsiniz, L�tfen kay�t olunuz.","Hata",null);
return;	
}	
if(u==mydata.kull)
{
dialoguyari("Kendinize Arkada�l�k g�nderemezsiniz","Hata",null);
return;	
}
dialogonay(u+" kullan�c�s�na Arkada�l�k �ste�i g�nderilecek Emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"FRENDADD"},{"prm":u}]}));	
});		
}
function frenddel(u)
{
dialogonay(u+" kullan�c�s� Arkada�l�ktan silinecek Emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"FRENDDEL"},{"prm":u}]}));	
});		
}
//admin 
var sonkomut = "";
function adminac(a,b)
{
a = strInt(a);
b =	strInt(b);
var abaslik = '';
var asrc='';
if(a<2)return;
yetkiler = [];
yetkiler.push([2,"nickayariyapabilir","Nick Dzn/Slblr",0]);
yetkiler.push([4,"NickRenkleriIslemiyapabilir","Nick Renk ��lem",0]);
yetkiler.push([8,"djekleyebilir","DJ Dzn/Slblr",0]);
yetkiler.push([16,"puanekleyebilir","Puan d�zenleyebilir",0]);
yetkiler.push([32,"premiumverebilir","Premium verebilir",0]);
yetkiler.push([64,"yetkiverebilir","Yetki verebilir",0]);
yetkiler.push([128,"ustyetkierisim","�st yetki Eri�imi",0]);
yetkiler.push([256,"genelmesajatabilir","Genel mesaj atabilir",1]);
yetkiler.push([512,"genelackapat","Genel A�/Kapa",1]);
yetkiler.push([1024,"geneltemizleyebilir","Genel temizleyebilir",1]);
yetkiler.push([2048,"odaayarlayabilir","Oda ayarlayabilir",0]);
yetkiler.push([4096,"banatabilir","Ban atabilir",1]);
yetkiler.push([8192,"sinirsizbanatabilir","S�n�rs�z Ban atabilir",0]);	
yetkiler.push([16384,"spamduzenleyebilir","Spam Dzn/Slblr",0]);	
yetkiler.push([32768,"forbidduzenleyebilir","Forbid Dzn/Slblr",0]);	
yetkiler.push([65536,"killatabilir","Kill atabilir",1]);	
yetkiler.push([131072,"susturabilir","�ye Susturabilir",1]);	
yetkiler.push([262144,"nickonaylayabilir","Nick Onaylayabilir",1]);
yetkiler.push([524288,"avataronaylayabilir","Avatar Onaylayabilir",1]);	
yetkiler.push([1048576,"banduzenleyebilir","Banlar� Dzn/Slblr",0]);
yetkiler.push([33554432,"rooterisim","ROOT Eri�imi",0]);
yetkilerb = [];
yetkilerb.push([2,"useragentgor","User Agent G�rebilir",1]);
yetkilerb.push([4,"ipgorebilir","IP g�rebilir",1]);
yetkilerb.push([8,"islemyapmamagor","��lem yapmama g�r",1]);
yetkilerb.push([16,"ozelspamdanmuaf","�zeli Spamdan muaf",1]);
yetkilerb.push([32,"yazdiklarispamdanmuaf","Yazd�klar� Spamdan muaf",1]);
yetkilerb.push([4096,"girisloglari","Giri� ��k�� Loglar�",1]);
yetkilerb.push([64,"komutloglari","Komut Loglar�",1]);
yetkilerb.push([128,"remoteloglari","Remote Loglar",0]);
yetkilerb.push([256,"spamloglari","Spam Loglar",0]);
yetkilerb.push([512,"kayitloglari","Kay�t ve Avatar Loglar�",1]);
yetkilerb.push([1024,"masaloglari","Masa Loglar�",0]);
yetkilerb.push([2048,"ozelloglari","�zel Loglar",0]);
yetkilerb.push([8192,"logsil","Log Silebilir",0]);
yetkilerb.push([16384,"muafozel","�zeller Logtan Muaf",0]);

var yetdiv = "";
var yetdivd="";
for (aa=0;aa<yetkiler.length;aa++)
{
if((a & yetkiler[aa][0])!==0)
{
var dds = '<div class="FGenY50" style="margin-top: 2px; margin-bottom: 2px;"><label class="Hand"><input type="checkbox" class="OrtaFont" name="'+yetkiler[aa][1]+'" id="'+yetkiler[aa][1]+'"> '+yetkiler[aa][2]+'</label></div>';	
yetdiv+= dds; 
if(yetkiler[aa][3]==1)yetdivd+= dds;
}
}
var yetdiva = "";
var yetdivb = "";
var yetdivad = "";
var yetdivbd = "";
for (aa=0;aa<yetkilerb.length;aa++)
{

if(yetkilerb[aa][0]==16384 && mydata.lobidata.uid==1)	
{
var dds =  '<div class="FGenY50" style="margin-top: 2px; margin-bottom: 2px;"><label class="Hand"><input type="checkbox" class="OrtaFont" name="'+yetkilerb[aa][1]+'" id="'+yetkilerb[aa][1]+'"> '+yetkilerb[aa][2]+'</label></div>';	
yetdiva+= dds; 
if(yetkilerb[aa][3]==1)yetdivad+= dds;	
	
}	

else if((b & yetkilerb[aa][0])!==0)
{
if (yetkilerb[aa][0]<64){
var dds =  '<div class="FGenY50" style="margin-top: 2px; margin-bottom: 2px;"><label class="Hand"><input type="checkbox" class="OrtaFont" name="'+yetkilerb[aa][1]+'" id="'+yetkilerb[aa][1]+'"> '+yetkilerb[aa][2]+'</label></div>';	
yetdiva+= dds; 
if(yetkilerb[aa][3]==1)yetdivad+= dds;
}
else
{
var dds =  '<div class="FGenY50" style="margin-top: 2px; margin-bottom: 2px;"><label class="Hand"><input type="checkbox" class="OrtaFont" name="'+yetkilerb[aa][1]+'" id="'+yetkilerb[aa][1]+'"> '+yetkilerb[aa][2]+'</label></div>';	 	
yetdivb+= dds;
if(yetkilerb[aa][3]==1)yetdivbd+= dds;
}
}
}

if(yetdiv !="") yetdiv = '<div style="margin-top: 6px; margin-bottom: 4px;" class="FGenY">Yetki Listesi:</div>'+yetdiv;
if(yetdiva !="") yetdiva = '<div style="margin-top: 6px; margin-bottom: 4px;" class="FGenY">Extra Yetkiler:</div>'+yetdiva;
if(yetdivb !="") yetdivb = '<div style="margin-top: 6px; margin-bottom: 4px;" class="FGenY">Log G�rme Yetkileri:</div>'+yetdivb;
if(yetdivd !="") yetdivd = '<div style="margin-top: 6px; margin-bottom: 4px;" class="FGenY">Yetki Listesi:</div>'+yetdivd;
if(yetdivad !="") yetdivad = '<div style="margin-top: 6px; margin-bottom: 4px;" class="FGenY">Extra Yetkiler:</div>'+yetdivad;
if(yetdivbd !="") yetdivbd = '<div style="margin-top: 6px; margin-bottom: 4px;" class="FGenY">Log G�rme Yetkileri:</div>'+yetdivbd;
var maindiv = $("#IskeletAdmin").clone();
maindiv.removeClass("Gizli");
maindiv.removeAttr("id");	
An7 = "<div id='anamenu' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDis'><legend>Admin Men�s�</legend><div class='FormAyarLbl FGenX'><label><div id='odaadidis' class='FGenY'><div class='FGenY100'>Ho� Geldin "+mydata.kull+"<br><br></label></div>";
An7+="</fieldset>";
An7+="<fieldset class='adminDis'><legend>Sunucu Penceresi</legend><div class='FormAyarLbl FGenX'></div>";
An7+="</fieldset></div>";
b7 = "<select class='OrtaFont Mtr54' id='AdminMenuSecim' style='width: 200px; color: white; background-color: green; float: left;'>"
if((a & 64) !== 0)
{
b7+= "<option value='2' style='text-align: left;'>Admin ��lemleri</option>";
An7+= '<div id="adminislem" style="width: 100%; height: 100%; display: none;" class="OrtaFont"><fieldset class="adminDis"><legend>Admin Listesi</legend><div class="FormAyarLbl FGenX"><label>Nick : </label><label style="float: right;" class="Hand"><input type="checkbox" name="kesinnick2" id="kesinnick2"> Kesin</label><div class="FGenXIc"><input type="text" id="arainpnickx2" name="arainpnickx2" class="FGenY Mtr54"></div></div><div style="text-align: right; padding-top: 4px; padding-bottom: 4px;" class="FGenY"><div id="getirbuton" class="FGenY butonYesil butonText defButon">Ara</div></div><div class="FGenY"><select class="FGenY OrtaFont" id="adminlistesix" size="15" style="height: auto !important; border: 1px solid;"></select></div><div class="FGenY"><div id="sayinesne" class="FGenY OrtaFont">Liste Adedi : <b>0</b></div></div><div style="text-align: right; padding-top: 4px; padding-bottom: 4px;" class="FGenY"><div id="suresizlerbuton" class="FGenY50 butonYesil butonText">S�resizler</div><div id="surelilerbuton" class="FGenY50Mr butonYesil butonText defButon">S�reliler</div></div><div style="text-align: right; padding-top: 4px; padding-bottom: 4px;" class="FGenY"><div id="yaklasanlarbuton" class="FGenY50 butonYesil butonText defButon">Yakla�anlar</div><div id="gecenlerbuton" class="FGenY50Mr butonYesil butonText">Ge�enler</div></div><div style="text-align: right; padding-top: 4px; padding-bottom: 4px;" class="FGenY"><div id="listeyialbuton" class="FGenY33 butonYesil butonText defButon">Listeyi Al</div><div id="yenieklebuton" class="FGenY34Mr butonMavi butonText">Yeni Ekle</div><div id="silbuton" class="FGenY33Mr butonKirmizi butonText">Sil</div></div></fieldset><fieldset id="formadminekle" class="adminDis" style="display: none;"><legend>Admin D�zenle</legend><div id="duzenlemodu" style="display: none;">1</div><div id="ekleyenDiv" class="FormAyarLbl FGenX"><label>Ekleyen: </label><div class="FGenXIc"><input class="OrtaFont Mtr54" id="ekleyen" name="ekleyen" disabled=""></div></div><div id="ekleTarihDiv" class="FormAyarLbl FGenX"><label>Eklenen Trh: </label><div class="FGenXIc"><input class="OrtaFont Mtr54" id="ekletarih" name="ekletarih" disabled=""></div></div><div class="FormAyarLbl FGenX"><label>Admin Nicki: </label><div class="FGenXIc"><input class="OrtaFont Mtr54" id="adminnick" name="adminnick" disabled="disabled"></div></div><div class="FormAyarLbl FGenX"><label>Bilgi Notu: </label><div class="FGenXIc"><input class="OrtaFont Mtr54" id="bilginotu" name="bilginotu"></div></div><div class="FormAyarLbl FGenX"><label>Seviye: </label><div class="FGenXIc"><select class="Hand OrtaFont Mtr54" id="seviye" name="seviye"></select></div></div><div class="FGenY"><div id="gunhesapla" style="float: right; margin-left: 4px; width: auto;" class="butonMavi butonText">G�n+</div><label style="float: right; margin-top: 4px; margin-bottom: 4px;" class="Hand"><input type="checkbox" name="suresiz" id="suresiz"> S�resiz Admin</label></div><div class="FormAyarLbl FGenX"><label>Tarih: </label><div class="FGenXIc"><input class="OrtaFont Mtr54" id="tarihadmin" name="tarihadmin" disabled="disabled"></div></div><div id="renkonizleme" style="display: inline-block; width: 100%; visibility: hidden;"><div style="float: left; display: inline-block;">Renk �nizleme&nbsp;:&nbsp;</div><div style="float: left; display: inline-block;">&lt;<div id="renkonizlemenick" style="display: inline-block;">Nick</div>&gt;&nbsp;</div><div id="renkonizlemeyazi" style="display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-align: left;">Yaz�lan Yaz�</div></div><div class="FormAyarLbl FGenX"><label>Nick Rengi (Css): </label><div class="FGenXIc"><select class="Hand" id="textnickrenkx1" name="textnickrenkx1"></select></div></div><div class="FormAyarLbl FGenX"><label>Yazi Rengi (Css): </label><div class="FGenXIc"><select class="Hand" id="textyazirenkx1" name="textyazirenkx1"></select></div></div>';
An7+= yetdiv+yetdiva+yetdivb+'<div id="adminSesYetkileri" class="FGenY" style="margin:8px 0;padding:8px;border:1px solid #777;border-radius:6px;box-sizing:border-box;"><div style="font-weight:bold;margin-bottom:6px;">Sesli Mesaj G\u00f6nderme Yetkileri (ROOT)</div><div style="display:flex;gap:12px;flex-wrap:wrap;"><label class="Hand"><input type="checkbox" id="admin_ozelses"> \u00d6zel Ses</label><label class="Hand"><input type="checkbox" id="admin_lobises"> Lobi Ses</label><label class="Hand"><input type="checkbox" id="admin_masases"> Masa Ses</label></div><small style="opacity:.75;">Yaln\u0131zca ROOT yetkilisi de\u011fi\u015ftirebilir.</small></div><div style="clear: both;"></div><div class="FGenY"><div id="admineklekaydetbuton" style="float: right;" class="FGenY50 butonMavi butonText">Kaydet</div></div></fieldset></div>';
}
if((a & 8) !== 0)
{
b7+= "<option value='3' style='text-align: left;'>Yay�nc� DJ ��lemleri</option>";
An7+= '<div id="djislem" style="width: 100%; height: 100%; display: none;" class="OrtaFont"><fieldset class="adminDis"><legend>Yay�nc� DJ Listesi</legend><div class="FormAyarLbl FGenX"><label>Nick : </label><label style="float: right;" class="Hand"><input type="checkbox" name="kesinnick2" id="kesinnick2"> Kesin</label><div class="FGenXIc"><input type="text" id="arainpnickx2" name="arainpnickx2" class="FGenY Mtr54"></div></div><div style="text-align: right; padding-top: 4px; padding-bottom: 4px;" class="FGenY"><div id="getirbuton" class="FGenY butonYesil butonText defButon">Ara</div></div><div class="FGenY"><select class="FGenY OrtaFont" id="adminlistesix" size="15" style="height: auto !important; border: 1px solid;"></select></div><div class="FGenY"><div id="sayinesne" class="FGenY OrtaFont">Liste Adedi : <b>0</b></div></div><div style="text-align: right; padding-top: 4px; padding-bottom: 4px;" class="FGenY"><div id="listeyialbuton" class="FGenY33 butonYesil butonText defButon">Listeyi Al</div><div id="yenieklebuton" class="FGenY34Mr butonMavi butonText">Yeni Ekle</div><div id="silbuton" class="FGenY33Mr butonKirmizi butonText">Sil</div></div></fieldset><fieldset id="formdjekle" class="adminDis" style="display: none;"><legend>Yay�nc� Dj D�zenle</legend><div id="duzenlemodu" style="display: none;">1</div><div id="ekleyenDiv" class="FormAyarLbl FGenX"><label>Ekleyen: </label><div class="FGenXIc"><input class="OrtaFont Mtr54" id="ekleyen" name="ekleyen" disabled=""></div></div><div id="ekleTarihDiv" class="FormAyarLbl FGenX"><label>Eklenen Trh: </label><div class="FGenXIc"><input class="OrtaFont Mtr54" id="ekletarih" name="ekletarih" disabled=""></div></div><div class="FormAyarLbl FGenX"><label>Yay�nc� Nicki: </label><div class="FGenXIc"><input class="OrtaFont Mtr54" id="adminnick" name="adminnick" disabled="disabled"></div></div><div class="FormAyarLbl FGenX"><label>Yay�n �ifresi: </label><div class="FGenXIc"><input class="OrtaFont Mtr54" id="ysifre" name="ysifre"></div></div><div class="FormAyarLbl FGenX"><label>Bilgi Notu: </label><div class="FGenXIc"><input class="OrtaFont Mtr54" id="bilginotu" name="bilginotu"></div><div class="FormAyarLbl FGenX"><label>Tarih: </label><div class="FGenXIc"><input class="OrtaFont Mtr54" id="tarihadmin" name="tarihadmin" disabled="disabled"></div></div><div id="renkonizleme" style="display: inline-block; width: 100%; visibility: hidden;"><div style="float: left; display: inline-block;">Renk �nizleme&nbsp;:&nbsp;</div><div style="float: left; display: inline-block;">&lt;<div id="renkonizlemenick" style="display: inline-block;">Nick</div>&gt;&nbsp;</div><div id="renkonizlemeyazi" style="display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-align: left;">Yaz�lan Yaz�</div></div><div class="FormAyarLbl FGenX"><label>Nick Rengi (Css): </label><div class="FGenXIc"><select class="Hand" id="textnickrenkx1" name="textnickrenkx1"></select></div></div><div class="FormAyarLbl FGenX"><label>Yazi Rengi (Css): </label><div class="FGenXIc"><select class="Hand" id="textyazirenkx1" name="textyazirenkx1"></select></div></div>';
An7+= yetdivd+yetdivad+yetdivbd+'<div style="clear: both;"></div><div class="FGenY"><div id="admineklekaydetbuton" style="float: right;" class="FGenY50 butonMavi butonText">Kaydet</div></div></fieldset></div>';
}
if((a & 32) !== 0)
{
b7+= "<option value='4' style='text-align: left;'>Premium ��lemleri</option>";
An7+= "<div id='premiumislem' style='width: 100%; height: 100%; display: none;' class='OrtaFont'><fieldset class='adminDis'><legend>Premium �yelikler</legend><div class='FormAyarLbl FGenX'><label>Nick Ara : </label><div id='nickarabuton' style='float: right;' class='butonMavi butonText'>  Ara  </div><div class='FGenXIc'><input type='text' id='nickpremara' name='nickpremara' class='FGenY Mtr54'></div></div><div class='FGenY'><select class='FGenY OrtaFont' id='premlistesix' size='15' style='height: auto !important; border: 1px solid;'></select></div><div class='FGenY'><div id='sayinesne' class='FGenY OrtaFont'>&nbsp;</div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='suresizlerbuton' class='FGenY50 butonYesil butonText'>S�resizler</div><div id='surelilerbuton' class='FGenY50Mr butonYesil butonText defButon'>S�reliler</div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='yaklasanlarbuton' class='FGenY butonYesil butonText defButon'>Yakla�anlar</div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='listeyialbuton' class='FGenY33 butonYesil butonText defButon'>Listeyi Al</div><div id='yenieklebuton' class='FGenY34Mr butonMavi butonText'>Yeni Ekle</div><div id='silbuton' class='FGenY33Mr butonKirmizi butonText'>Sil</div></div></fieldset><fieldset id='formpremekle' class='adminDis'><legend>Premium �yelik Ekle/D�zenle</legend><div id='duzenlemodu' style='display: none;'>0</div><div id='ekleyenDiv' class='FormAyarLbl FGenX'><label>Ekleyen: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='premekleyen' name='premekleyen' disabled></div></div><div id='ekleTarihDiv' class='FormAyarLbl FGenX'><label>Eklenen Trh: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='premekletarih' name='premekletarih' disabled></div></div><div class='FormAyarLbl FGenX'><label>Premium Nick: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='premnick' name='premnick'></div></div><div class='FormAyarLbl FGenX'><label>Not: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='premsebep' name='premsebep'></div></div><div id='premSesYetkileri' class='FGenY' style='margin:8px 0;padding:8px;border:1px solid #777;border-radius:6px;box-sizing:border-box;'><div style='font-weight:bold;margin-bottom:6px;'>Sesli Mesaj G�nderme Yetkileri (ROOT)</div><div style='display:flex;gap:12px;flex-wrap:wrap;'><label class='Hand'><input type='checkbox' id='prem_ozelses'> �zel Ses</label><label class='Hand'><input type='checkbox' id='prem_lobises'> Lobi Ses</label><label class='Hand'><input type='checkbox' id='prem_masases'> Masa Ses</label></div><small style='opacity:.75;'>Yaln�zca ROOT yetkilisi de�i�tirebilir.</small></div><div id='premseviyeDiv' class='FormAyarLbl FGenX'><label>Seviye: </label><div class='FGenXIc'><select class='Hand OrtaFont Mtr54' id='premseviye' name='premseviye'></select></div></div><div class='FGenY'><div id='gunhesapla' style='float: right; margin-left: 4px; width: auto;' class='butonMavi butonText'>G�n+</div><label style='float: right; margin-top: 4px; margin-bottom: 4px;' class='Hand'><input type='checkbox' name='suresiz' id='suresiz'> S�resiz Premium</label></div><div class='FormAyarLbl FGenX'><label>Tarih: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='tarihprem' name='tarihprem'></div></div><div id='renkonizleme' style='display: inline-block; width: 100%;'><div style='float: left; display: inline-block;'>Renk �nizleme&nbsp;:&nbsp;</div><div style='float: left; display: inline-block;'>&lt;<div id='renkonizlemenick' style='display: inline-block;'>Nick</div>&gt;&nbsp;</div><div id='renkonizlemeyazi' style='display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-align: left;'>Yaz�lan Yaz�</div></div><div class='FormAyarLbl FGenX'><label>Nick Rengi (Css): </label><div class='FGenXIc'><select class='Hand' id='textnickrenkx2' name='textnickrenkx2'></select></div></div><div class='FormAyarLbl FGenX'><label>Yazi Rengi (Css): </label><div class='FGenXIc'><select class='Hand' id='textyazirenkx2' name='textyazirenkx2'></select></div></div><div class='FGenY'><div id='premeklekaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Kaydet</div></div></fieldset></div>";
}
if((a & 2) !== 0)
{
b7+= "<option value='5' style='text-align: left;'>Nick ��lemleri</option>";
An7+= "<div id='adminnickislem' style='width: 100%; height: 100%; display: none;' class='OrtaFont'><fieldset class='adminDis'><legend>Nick Listesi</legend><div class='FormAyarLbl FGenX'><label>Nick : </label><label style='float: right;' class='Hand'><input type='checkbox' name='kesinnick' id='kesinnick'> Kesin</label><div class='FGenXIc'><input type='text' id='nickislemara' name='nickislemara' class='FGenY Mtr54'></div></div><div class='FormAyarLbl FGenX'><label>Mail : </label><label style='float: right;' class='Hand'><input type='checkbox' name='kesinmail' id='kesinmail'> Kesin</label><div class='FGenXIc'><input type='text' id='mailara' name='mailara' class='FGenY Mtr54'></div></div><div class='FormAyarLbl FGenX'><label>Ad : </label><label style='float: right;' class='Hand'><input type='checkbox' name='kesinad' id='kesinad'> Kesin</label><div class='FGenXIc'><input type='text' id='adara' name='adara' class='FGenY Mtr54'></div></div><div class='FormAyarLbl FGenX'><label>Soyad : </label><label style='float: right;' class='Hand'><input type='checkbox' name='kesinsoyad' id='kesinsoyad'> Kesin</label><div class='FGenXIc'><input type='text' id='soyadara' name='soyadara' class='FGenY Mtr54'></div></div><div class='FormAyarLbl FGenX'><label>Son IP : </label><label style='float: right;' class='Hand'><input type='checkbox' name='kesinip' id='kesinip'> Kesin</label><div class='FGenXIc'><input type='text' id='sonipara' name='sonipara' class='FGenY Mtr54'></div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='getirbuton' class='FGenY50 butonYesil butonText defButon'>Ara</div><div id='sonXXbuton' class='FGenY50Mr butonYesil butonText'>Son Nickler</div></div><div class='FGenY'><select class='FGenY OrtaFont' id='nicklistesix' size='7' style='height: auto !important; border: 1px solid;'></select></div><div class='FGenY'><div id='sayinesne' class='FGenY OrtaFont'>&nbsp;</div></div><div style='text-align: right; padding-top: 4px;' class='FGenY'><div id='silbuton' class='FGenY50 butonMavi butonText'>Sil</div><div id='sifredegisbuton' class='FGenY50Mr butonMavi butonText'>�ifre De�i�</div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='nickdegisbuton' class='FGenY50 butonMavi butonText'>Nick De�i�tir</div><div id='nickpuandegisbuton' class='FGenY50Mr butonMavi butonText'>Puan De�i�tir</div></div><div style='text-align: right; padding-bottom: 4px;' class='FGenY'><div id='nickbanla' class='FGenY50 butonMavi butonText'>Banla (S�reli)</div><div id='nickbanlasuresiz' class='FGenY50Mr butonMavi butonText'>Banla (S�resiz)</div></div></fieldset><fieldset id='formnickbilgiduzenle' class='adminDis'><legend>Nick Bilgisi D�zenle</legend><div class='FormAyarLbl FGenX'><label>Nick: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textnick' name='textnick' disabled></div></div><div class='FormAyarLbl FGenX'><label>Son IP: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textip' name='textip' disabled></div></div><div class='FormAyarLbl FGenX'><label>Kay�t IP: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textipk' name='textipk' disabled></div></div><div class='FormAyarLbl FGenX'><label>Kay�t Tar: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textkayittar' name='textkayittar' disabled></div></div><div class='FormAyarLbl FGenX'><label>Son ��k�� Tar: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textsoncikis' name='textsoncikis' disabled></div></div><div class='FormAyarLbl FGenX'><label>Toplam Online S�re: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='texttoplamonline' name='texttoplamonline' disabled></div></div><div class='FormAyarLbl FGenX'><label>Mail Adresi: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textmail' name='textmail'></div></div><div class='FormAyarLbl FGenX'><label>Ad�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textisim' name='textad'></div></div><div class='FormAyarLbl FGenX'><label>Soyad�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textsoyad' name='textsoyad'></div></div><div class='FormAyarLbl FGenX'><label>Cinsiyeti: </label><div class='FGenXIc'><select class='Hand OrtaFont Mtr54' id='textcins' name='textcins'><option value='0'>Bilinmiyor</option><option value='1'>Bay</option><option value='2'>Bayan</option></select></div></div><div class='FormAyarLbl FGenX'><label>D��mesin: </label><div class='FGenXIc'><select class='Hand OrtaFont Mtr54' id='textnoexp' name='textnoexp'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FormAyarLbl FGenY'><div id='nickbilgikaydetbuton' style='float: right;' class='FGenY butonMavi butonText'>Kaydet</div></div><div style='text-align: left; padding-top: 4px;' class='FGenY'><div id='avatardegisbuton' class='FGenY50 butonMavi butonText'>Avatar D�zenle</div><div id='avatarsilbuton' class='FGenY50Mr butonMavi butonText'>Avatar Sil</div></div><div style='text-align: left; padding-top: 4px;' class='FGenY'><div id='avataryok' style='text-align: left;' class='FGenY'>Avatar Bulunamad�.</div><div id='avatarvar' class='FGenY' style='text-align: left; cursor: pointer; cursor: hand;'>Kullan�c� Avatar� : <img id='avatarvarimg' style='text-align: left; width: 60px; height: 60px;' border='0'></div></div></fieldset><fieldset id='formnicksifreduzenle' class='adminDis'><legend>Nick �ifresi D�zenle</legend><div class='FormAyarLbl FGenX'><label>Nick: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textnick2' name='textnick2' disabled></div></div><div class='FormAyarLbl FGenX'><label>Yeni �ifre: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='yenisifre' name='yenisifre'></div></div><div class='FormAyarLbl FGenY'><div id='nicksifirlaolusturbuton' class='FGenY50 butonMavi butonText'>�ifre S�f�rlama Linki</div><div id='nicksifrekaydetbuton' class='FGenY50Mr butonMavi butonText'>�ifreyi De�i�tir</div></div></fieldset><fieldset id='formnickxduzenle' class='adminDis'><legend>Nick D�zenle</legend><div class='FormAyarLbl FGenX'><label>Nick: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textnick3' name='textnick3' disabled></div></div><div class='FormAyarLbl FGenX'><label>Yeni Nick: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='yeninick' name='yeninick'></div></div><div class='FormAyarLbl FGenY'><div id='nickkaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Nicki De�i�tir</div></div></fieldset><fieldset id='formnickpuanduzenle' class='adminDis'><legend>Nick Puan� D�zenle</legend><div class='FormAyarLbl FGenX'><label>Nick: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textnick4' name='textnick4' disabled></div></div><div class='FormAyarLbl FGenX'><label>Puan�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textpuan' name='textpuan'></div></div><div class='FormAyarLbl FGenX'><label>Ismarlama Puan�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textpuanism' name='textpuanism'></div></div><div class='FormAyarLbl FGenX'><label>Kazand���: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textkazandigi' name='textkazandigi'></div></div><div class='FormAyarLbl FGenX'><label>Kaybetti�i: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textkaybettigi' name='textkaybettigi'></div></div><div class='FormAyarLbl FGenX'><label>Yar�m B�rakt���: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textyarimbiraktigi' name='textyarimbiraktigi'></div></div><div class='FormAyarLbl FGenY'><div id='nickpuankaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Puan� G�ncelle</div></div></fieldset></div>";
}
if((a & 4) !== 0)
{
b7+= "<option value='6' style='text-align: left;'>Nick Renk Y�netimi</option>";
An7+= "<div id='adminnickrenkyonetimi' style='width: 100%; height: 100%; display: none;' class='OrtaFont'><fieldset class='adminDis'><legend>Nick Renk Listesi</legend><div class='FormAyarLbl FGenX'><label>Nick Ara : </label><div id='nickarabuton' style='float: right;' class='butonMavi butonText'>  Ara  </div><div class='FGenXIc'><input type='text' id='nickrenkleriara' name='nickrenkleriara' class='FGenY Mtr54'></div></div><div class='FGenY'><select class='FGenY OrtaFont' id='nickrenklerilistesix' size='15' style='height: auto !important; border: 1px solid;'></select></div><div class='FGenY'><div id='sayinesne' class='FGenY OrtaFont'>&nbsp;</div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='suresizlerbuton' class='FGenY50 butonYesil butonText'>S�resizler</div><div id='surelilerbuton' class='FGenY50Mr butonYesil butonText defButon'>S�reliler</div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='yaklasanlarbuton' class='FGenY butonYesil butonText defButon'>Yakla�anlar</div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='listeyialbuton' class='FGenY33 butonYesil butonText defButon'>Listeyi Al</div><div id='yenieklebuton' class='FGenY34Mr butonMavi butonText'>Yeni Ekle</div><div id='silbuton' class='FGenY33Mr butonKirmizi butonText'>Sil</div></div></fieldset><fieldset id='formnickrenkleriekle' class='adminDis'><legend>�yelik i�in Nick Rengi Ekle/D�zenle</legend><div id='duzenlemodu' style='display: none;'>0</div><div id='ekleyenDiv' class='FormAyarLbl FGenX'><label>Ekleyen: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='nickrenkekleyen' name='nickrenkekleyen' disabled></div></div><div id='ekleTarihDiv' class='FormAyarLbl FGenX'><label>Eklenen Trh: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='renkekletarih' name='renkekletarih' disabled></div></div><div class='FormAyarLbl FGenX'><label>Nick: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='nickrenknick' name='nickrenknick'></div></div><div class='FormAyarLbl FGenX'><label>Sebep: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='nickrenksebep' name='nickrenksebep'></div></div><div class='FGenY'><div id='gunhesapla' style='float: right; margin-left: 4px; width: auto;' class='butonMavi butonText'>G�n+</div><label style='float: right; margin-top: 4px; margin-bottom: 4px;' class='Hand'><input type='checkbox' name='suresiz' id='suresiz'> S�resiz Renk</label></div><div class='FormAyarLbl FGenX'><label>Tarih: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='tarihnickrenk' name='tarihnickrenk'></div></div><div id='renkonizleme' style='display: inline-block; width: 100%;'><div style='float: left; display: inline-block;'>Renk �nizleme&nbsp;:&nbsp;</div><div style='float: left; display: inline-block;'>&lt;<div id='renkonizlemenick' style='display: inline-block;'>Nick</div>&gt;&nbsp;</div><div id='renkonizlemeyazi' style='display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-align: left;'>Yaz�lan Yaz�</div></div><div class='FormAyarLbl FGenX'><label>Nick Rengi (Css): </label><div class='FGenXIc'><select class='Hand' id='textnickrenk' name='textnickrenk'></select></div></div><div class='FormAyarLbl FGenX'><label>Yazi Rengi (Css): </label><div class='FGenXIc'><select class='Hand' id='textyazirenk' name='textyazirenk'></select></div></div><div class='FGenY'><div id='nickrenkeklekaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Kaydet</div></div></fieldset></div>";
}
if((a & 262144) !== 0 && nickTalepYetkili()){
 b7+="<option value='248' style='text-align:left;'>Nick De�i�im Talebi</option>";
 An7+="<div id='adminnickdegistalep' style='width: 100%; height: 100%; display: none;' class='OrtaFont'><fieldset class='adminDis'><legend>Nick De�i�im Talepleri</legend><div class='FormAyarLbl FGenX'><select class='FGenY OrtaFont' id='nicktalepListesi' size='15' style='height: auto !important; border: 1px solid;'></select></div><div class='FGenY'><div id='nicktalepSayisi' class='FGenY OrtaFont'>Liste adedi: 0</div></div><div class='FGenY' id='nicktalepDetay' style='overflow-wrap:anywhere;'></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><button type='button' id='nicktalepYenile' class='FGenY33 butonYesil butonText defButon'>Listeyi Al</button><button type='button' id='nicktalepOnay' class='FGenY34Mr butonMavi butonText' disabled>Onayla</button><button type='button' id='nicktalepRed' class='FGenY33Mr butonKirmizi butonText' disabled>Reddet</button></div><div class='FGenY FontK' id='nicktalepDurum' role='status'></div><div class='FGenY FontK'>�ye �evrimi�iyse onay bildirimi g�nderilir ve 10 saniye sonra oturumu kapat�l�r.</div></fieldset></div>";
}
if((a & 262144) !== 0)
{
b7+= "<option value='7' style='text-align: left;'>Nick Onaylama</option>";
An7 += "<div id='adminnickonayislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDis'><legend>Onays�z Nick Listesi</legend><div class='FormAyarLbl FGenX'><select class='FGenY OrtaFont' id='nickonaylistesix' size='15' style='height: auto !important; border: 1px solid;'></select></div><div class='FGenY'><div id='sayinesne' class='FGenY OrtaFont'>Liste Adedi : <b>0</b></div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='ipkayitbuton' class='FGenY50 butonMavi butonText'>IP Kay�tlar�</div><div id='mailkayitbuton' class='FGenY50Mr butonMavi butonText'>Mail Kay�tlar�</div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='listeyialbuton' class='FGenY33 butonYesil butonText defButon'>Listeyi Al</div><div id='onaylabuton' class='FGenY34Mr butonMavi butonText'>Onayla</div><div id='silbuton' class='FGenY33Mr butonKirmizi butonText'>Kayd� Sil</div></div></fieldset><fieldset id='formnickbilgigor' class='adminDis' style='display: none;'><legend>Nick Bilgileri</legend><div class='FormAyarLbl FGenX'><label>Nick: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textnickonay' name='textnickonay' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Son IP: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textiponay' name='textiponay' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Kay�t IP: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textipkonay' name='textipkonay' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Kay�t Tar: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textkayittaronay' name='textkayittaronay' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Son ��k�� Tar: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textsoncikisonay' name='textsoncikisonay' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Mail Adresi: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textmailonay' name='textmailonay' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Cinsiyeti: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textcinsonay' name='textcinsonay' disabled=''></div></div></fieldset></div>"
}
if((a & 4) !== 0)
{
b7+= "<option value='8' style='text-align: left;'>Masa �kon Listesi</option>";
An7 += "<div id='adminmasanoyonetimi' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDis'><legend>Masa Numaras� Listesi</legend><div class='FormAyarLbl FGenX'><label>Nick Ara : </label><div id='nickarabuton' style='float: right;' class='butonMavi butonText'>  Ara  </div><div class='FGenXIc'><input type='text' id='ozelmasaleriara' name='ozelmasaleriara' class='FGenY Mtr54'></div></div><div class='FGenY'><select class='FGenY OrtaFont' id='ozelmasalerilistesix' size='15' style='height: auto !important; border: 1px solid;'></select></div><div class='FGenY'><div id='sayinesne' class='FGenY OrtaFont'>Liste Adedi : <b>0</b></div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='suresizlerbuton' class='FGenY50 butonYesil butonText'>S�resizler</div><div id='surelilerbuton' class='FGenY50Mr butonYesil butonText defButon'>S�reliler</div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='yaklasanlarbuton' class='FGenY butonYesil butonText defButon'>Yakla�anlar</div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='listeyialbuton' class='FGenY33 butonYesil butonText defButon'>Listeyi Al</div><div id='yenieklebuton' class='FGenY34Mr butonMavi butonText'>Yeni Ekle</div><div id='silbuton' class='FGenY33Mr butonKirmizi butonText'>Sil</div></div></fieldset><fieldset id='formozelmasaleriekle' class='adminDis' style='display: none;'><legend>Masa Numaras� Ekle/D�zenle</legend><div id='duzenlemodu' style='display: none;'>0</div><div id='ekleyenDiv' class='FormAyarLbl FGenX'><label>Ekleyen: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='ozelmasaekleyen' name='ozelmasaekleyen' disabled=''></div></div><div id='ekleTarihDiv' class='FormAyarLbl FGenX'><label>Eklenen Trh: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='ozelmasatarih' name='ozelmasatarih' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Nick: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='ozelmasanick' name='ozelmasanick'></div></div><div class='FGenY'><div id='gunhesapla' style='float: right; margin-left: 4px; width: auto;' class='butonMavi butonText'>G�n+</div><label style='float: right; margin-top: 4px; margin-bottom: 4px;' class='Hand'><input type='checkbox' name='suresiz' id='suresiz'> S�resiz Masa No</label></div><div class='FormAyarLbl FGenX'><label>Tarih: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='tarihozelmasa' name='tarihozelmasa'></div></div><div class='FormAyarLbl FGenX'><label>Masa Numaras�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textayar1' name='textayar1'></div></div><div class='FormAyarLbl FGenX'><label>Masa Mesaj�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='textayar2' name='textayar2'></div></div><div class='FormAyarLbl FGenX'><label>�kon Se�imi: </label><div class='FGenXIc'><select class='Hand OrtaFont Mtr54' id='iconsecim' name='iconsecim'></select></div></div><div id='iconsecimdiv' style='text-align: left; padding-top: 4px; visibility: hidden;' class='FGenY'><div class='FGenY' style='text-align: left; cursor: pointer; cursor: hand;'>Icon �nizleme : <div id='icononizleme' class='IconIsmarlaYaziX IconB2' style='text-align: left;'></div></div></div><div class='FGenY'><div id='ozelmasaeklekaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Kaydet</div></div></fieldset></div>"
}
if((a & 131072) !== 0)
{
b7+= "<option value='9' style='text-align: left;'>Nick Susturma ��lemleri</option>";
An7+= "<div id='adminsusturislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDis'><legend>Susturulmu� �yelikler</legend><div class='FormAyarLbl FGenX'><label>Nick Ara : </label><div id='nickarabuton' style='float: right;' class='butonMavi butonText'>  Ara  </div><div class='FGenXIc'><input type='text' id='nicksusturara' name='nicksusturara' class='FGenY Mtr54'></div></div><div class='FGenY'><select class='FGenY OrtaFont' id='susturlistesix' size='15' style='height: auto !important; border: 1px solid;'></select></div><div class='FGenY'><div id='sayinesne' class='FGenY OrtaFont'>Liste Adedi : <b>0</b></div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='suresizlerbuton' class='FGenY50 butonYesil butonText'>S�resizler</div><div id='surelilerbuton' class='FGenY50Mr butonYesil butonText defButon'>S�reliler</div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='yaklasanlarbuton' class='FGenY butonYesil butonText defButon'>Yakla�anlar</div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='listeyialbuton' class='FGenY33 butonYesil butonText defButon'>Listeyi Al</div><div id='yenieklebuton' class='FGenY34Mr butonMavi butonText'>Yeni Ekle</div><div id='silbuton' class='FGenY33Mr butonKirmizi butonText'>Sil</div></div></fieldset><fieldset id='formsusturekle' class='adminDis' style='display: none;'><legend>�yelik i�in Susturma Ekle/D�zenle</legend><div id='duzenlemodu' style='display: none;'>0</div><div id='ekleyenDiv' class='FormAyarLbl FGenX'><label>Ekleyen: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='susturekleyen' name='susturekleyen' disabled=''></div></div><div id='ekleTarihDiv' class='FormAyarLbl FGenX'><label>Eklenen Trh: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='susturekletarih' name='susturekletarih' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Susturulacak Nick: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='susturnick' name='susturnick'></div></div><div class='FormAyarLbl FGenX'><label>Sebep: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='sustursebep' name='sustursebep'></div></div><div class='FGenY'><div id='gunhesapla' style='float: right; margin-left: 4px; width: auto;' class='butonMavi butonText'>G�n+</div><label style='float: right; margin-top: 4px; margin-bottom: 4px;' class='Hand'><input type='checkbox' name='suresiz' id='suresiz'> S�resiz Sustur</label></div><div class='FormAyarLbl FGenX'><label>Tarih: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='tarihsustur' name='tarihsustur'></div></div><div class='FormAyarLbl FGenX'><label>Saat: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='saasustur' name='saasustur'></div></div><div class='FGenY'><div id='sustureklekaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Kaydet</div></div></fieldset></div>";
}
if((a & 1048576) !== 0)
{
b7+= "<option value='10' style='text-align: left;'>Ban ��lemleri</option>";
An7+= "<div id='adminbanislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDis'><legend>At�lan Banlar</legend><div class='FormAyarLbl FGenX'><label>Nick Ara : </label><div class='FGenXIc'><input type='text' id='nickbanara' name='nickbanara' class='FGenY Mtr54'></div></div><div class='FormAyarLbl FGenX'><label>IP Ara : </label><div class='FGenXIc'><input type='text' id='ipbanara' name='ipbanara' class='FGenY Mtr54'></div></div><div class='FormAyarLbl FGenX'><label>Cihaz Ara : </label><div class='FGenXIc'><input type='text' id='cihazbanara' name='cihazbanara' class='FGenY Mtr54'></div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='getirbuton' class='FGenY butonYesil butonText defButon'>Ara</div></div><div class='FGenY'><select class='FGenY OrtaFont' id='banlistesix' size='15' style='height: auto !important; border: 1px solid;'></select></div><div class='FGenY'><div id='sayinesne' class='FGenY OrtaFont'></div></div><div id='nickbanbuton' class='FGenY33 butonYesil butonText defButon'>Nick Banlar�</div><div id='ipbanbuton' class='FGenY33Mr butonYesil butonText defButon'>IP Banlar�</div><div id='cihazbanbuton' class='FGenY33Mr butonYesil butonText defButon'>Cihaz Banlar�</div><div style='text-align: right; padding-top: 4px;' class='FGenY'><div id='listele' class='FGenY33 butonYesil butonText'>Liste Al</div><div id='yenieklebuton' class='FGenY33Mr butonMavi butonText'>Yeni Ekle</div><div id='silbuton' class='FGenY33Mr butonKirmizi butonText'>Sil</div></div></fieldset><fieldset id='formbanekle' class='adminDis' style='display: none;'><legend>Ban Ekle/D�zenle</legend><div id='duzenlemodu' style='display: none;'>0</div><div id='ekleyenDiv' class='FormAyarLbl FGenX'><label>Ekleyen: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='banekleyen' name='banekleyen' disabled=''></div></div><div id='ekleTarihDiv' class='FormAyarLbl FGenX'><label>Eklenen Trh: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='banekletarih' name='banekletarih' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Nick: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='bannick' name='bannick'></div></div><div class='FormAyarLbl FGenX'><label>IP: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='banip' name='banip'></div></div><div class='FormAyarLbl FGenX'><label>Cihaz: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='bancihaz' name='bancihaz'></div></div><div class='FormAyarLbl FGenX'><label>Ban Sebebi: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='bansebep' name='bansebep'></div></div><div class='FGenY'><div id='gunhesapla' style='float: right; margin-left: 4px; width: auto;' class='butonMavi butonText'>G�n+</div><label style='float: right; margin-top: 4px; margin-bottom: 4px;' class='Hand'><input type='checkbox' name='suresiz' id='suresiz'> S�resiz Banla</label></div><div class='FormAyarLbl FGenX'><label>Tarih: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='tarihban' name='tarihban'></div></div><div class='FGenY'><div id='baneklekaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Kaydet</div></div></fieldset></div>";
}
if((a & 256) !== 0 && mydata.lobidata.yetkis>3)
{
b7+= "<option value='11' style='text-align: left;'>Oto Global ��lemleri</option>";
An7+= "<div id='otoglobalislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDis'><legend>OtoGlobal Listesi</legend><div class='FGenY'><select class='FGenY OrtaFont' id='otogloballistesix' size='15' style='height: auto !important; border: 1px solid;'></select></div><div class='FGenY'><div id='sayinesne' class='FGenY OrtaFont'>Liste Adedi : <b>0</b></div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='listeyialbuton' class='FGenY33 butonYesil butonText defButon'>Listeyi Al</div><div id='yenieklebuton' class='FGenY34Mr butonMavi butonText'>Yeni Ekle</div><div id='silbuton' class='FGenY33Mr butonKirmizi butonText'>Sil</div></div></fieldset><fieldset id='formotoglobalekle' class='adminDis' style='display: none;'><legend>�yelik i�in OtoGlobal Ekle/D�zenle</legend><div id='duzenlemodu' style='display: none;'>0</div><div id='ekleyenDiv' class='FormAyarLbl FGenX'><label>Ekleyen: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='otoglobalekleyen' name='otoglobalekleyen' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Global Mesaj: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='otoglobalextstr' name='otoglobalextstr'></div></div><div class='FormAyarLbl FGenX'><label>Saat: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='saaotoglobal' name='saaotoglobal'></div></div><div style='margin-top: 6px; margin-bottom: 4px;' class='FGenY'>Hangi G�nler:</div><div class='FGenY50' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun0' id='etkgun0'> Pazar</label></div><div class='FGenY50Mr' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun1' id='etkgun1'> Pazartesi</label></div><div style='clear: both;'></div><div class='FGenY50' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun2' id='etkgun2'> Sal�</label></div><div class='FGenY50Mr' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun3' id='etkgun3'> �ar�amba</label></div><div style='clear: both;'></div><div class='FGenY50' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun4' id='etkgun4'> Per�embe</label></div><div class='FGenY50Mr' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun5' id='etkgun5'> Cuma</label></div><div style='clear: both;'></div><div class='FGenY' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun6' id='etkgun6'> Cumartesi</label></div><div class='FGenY'><div id='otoglobaleklekaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Kaydet</div></div></fieldset></div>";
}
if((a & 16384) !== 0)
{
b7+= "<option value='13' style='text-align: left;'>Spam Ayarlar�</option>";
An7+= "<div id='adminspamislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDis'><legend>Spam Listesi</legend><div class='FormAyarLbl FGenX'><label>Test C�mlesi : </label><div id='spamtestbuton' style='float: right;' class='butonMavi butonText'>  Test Et  </div><div class='FGenXIc'><input type='text' id='spamtest' name='spamtest' class='FGenY Mtr54'></div></div><div class='FGenY'><select class='FGenY OrtaFont' id='spamlistesix' size='15' style='height: auto !important; border: 1px solid;'></select></div><div class='FGenY'><div id='sayinesne' class='FGenY OrtaFont'>Liste Adedi : <b>0</b></div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='listeyialbuton' class='FGenY33 butonYesil butonText defButon'>Listeyi Al</div><div id='yenieklebuton' class='FGenY34Mr butonMavi butonText'>Yeni Ekle</div><div id='silbuton' class='FGenY33Mr butonKirmizi butonText'>Sil</div></div></fieldset><fieldset id='formspamekle' class='adminDis' style='display: none;'><legend>Spam Ekle/D�zenle</legend><div id='duzenlemodu' style='display: none;'>0</div><div id='ekleyenDiv' class='FormAyarLbl FGenX'><label>Ekleyen: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='spmekleyen' name='spmekleyen' disabled=''></div></div><div id='ekleTarihDiv' class='FormAyarLbl FGenX'><label>Eklenen Trh: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='spamekletarih' name='spamekletarih' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Spam Kal�b�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='spamkalip' name='spamkalip'></div></div><div class='FormAyarLbl FGenX'><label>Spam Sebebi: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='spamsebep' name='spamsebep'></div></div><div class='FGenY'><div class='FGenY'>Aktif Oldu�u Yerler :</div></div><div class='FGenY'><div class='FGenY'><label class='Hand'><input type='checkbox' name='lobiaktif' id='lobiaktif' checked=''> Lobi i�in aktif</label></div></div><div class='FGenY'><div class='FGenY'><label class='Hand'><input type='checkbox' name='ozelaktif' id='ozelaktif' checked=''> �zel i�in aktif</label></div></div><div class='FGenY'><div class='FGenY'><label class='Hand'><input type='checkbox' name='masaaktif' id='masaaktif' checked=''> Masa i�in aktif</label></div></div><div class='FGenY'><div class='FGenY'>Uygulama Ayarlar� :</div></div><div class='FGenY'><div class='FGenY'><label class='Hand'><input type='checkbox' name='killat' id='killat'> Kill At</label></div></div><div class='FGenY'><div class='FGenY'><label class='Hand'><input type='checkbox' name='uyarigoster' id='uyarigoster' checked=''> Uyar� G�ster</label></div></div><div class='FGenY'><div class='FGenY'><label class='Hand'><input type='checkbox' name='engelle' id='engelle' checked=''> G�nderiyi Engelle</label></div></div><div class='FGenY'><div class='FGenY'><label class='Hand'><input type='checkbox' name='banla' id='banla' checked=''> Kullan�c�y� Banla</label></div></div><div class='FGenY'><div class='FGenY'><label class='Hand'><input type='checkbox' name='banip' id='banip' checked=''> IP Adresini Banla</label></div></div><div class='FGenY'><div id='spameklekaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Kaydet</div></div></fieldset></div>";
}
if((a & 32768) !== 0)
{
b7+= "<option value='14' style='text-align: left;'>Forbid Listesi</option>";
An7+="<div id='adminforbidislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDis'><legend>Forbid Listesi</legend><div class='FormAyarLbl FGenX'><label>Test : </label><div id='forbidtestbuton' style='float: right;' class='butonMavi butonText'> Test Et </div><div class='FGenXIc'><input type='text' id='forbidtest' name='forbidtest' class='FGenY Mtr54'></div></div><div class='FGenY'><select class='FGenY OrtaFont' id='forbidlistesix' size='15' style='height: auto !important; border: 1px solid;'></select></div><div class='FGenY'><div id='sayinesne' class='FGenY OrtaFont'>Liste Adedi : <b>0</b></div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='listeyialbuton' class='FGenY33 butonYesil butonText defButon'>Listeyi Al</div><div id='yenieklebuton' class='FGenY34Mr butonMavi butonText'>Yeni Ekle</div><div id='silbuton' class='FGenY33Mr butonKirmizi butonText'>Sil</div></div></fieldset><fieldset id='formforbidekle' class='adminDis' style='display: none;'><legend>Forbid Ekle/D�zenle</legend><div id='duzenlemodu' style='display: none;'>0</div><div id='ekleyenDiv' class='FormAyarLbl FGenX'><label>Ekleyen: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='forbidekleyen' name='forbidekleyen' disabled=''></div></div><div id='ekleTarihDiv' class='FormAyarLbl FGenX'><label>Eklenen Trh: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='forbidekletarih' name='forbidekletarih' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Forbid Kal�b�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='forbidkalip' name='forbidkalip'></div></div><div class='FormAyarLbl FGenX'><label>Ban Sebebi: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='forbidsebep' name='forbidsebep'></div></div><div class='FGenY'><div id='forbideklekaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Kaydet</div></div></fieldset></div>";
b7+= "<option value='15' style='text-align: left;'>Yasakl� Mailler</option>";
An7+="<div id='mailyskislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDis'><legend>Yasak Mail Kal�plar�</legend><div class='FormAyarLbl FGenX'><label>Test : </label><div id='mailysktestbuton' style='float: right;' class='butonMavi butonText'> Test Et </div><div class='FGenXIc'><input type='text' id='mailysktest' name='mailysktest' class='FGenY Mtr54'></div></div><div class='FGenY'><select class='FGenY OrtaFont' id='maillistesix' size='15' style='height: auto !important; border: 1px solid;'></select></div><div class='FGenY'><div id='sayinesne' class='FGenY OrtaFont'>Liste Adedi : <b>0</b></div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='listeyialbuton' class='FGenY33 butonYesil butonText defButon'>Listeyi Al</div><div id='yenieklebuton' class='FGenY34Mr butonMavi butonText'>Yeni Ekle</div><div id='silbuton' class='FGenY33Mr butonKirmizi butonText'>Sil</div></div></fieldset><fieldset id='formmailekle' class='adminDis' style='display: none;'><legend>Mail Kal�b� Ekle/D�zenle</legend><div id='duzenlemodu' style='display: none;'>0</div><div id='ekleyenDiv' class='FormAyarLbl FGenX'><label>Ekleyen: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='mailyskekleyen' name='mailyskekleyen' disabled=''></div></div><div id='ekleTarihDiv' class='FormAyarLbl FGenX'><label>Eklenen Trh: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='mailyskekletarih' name='mailyskekletarih' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Mail Kal�b�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='mailkalip' name='mailkalip'></div></div><div class='FormAyarLbl FGenX'><label>Yasaklanma Sebebi: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='mailsebep' name='mailsebep'></div></div><div class='FGenY'><div id='maileklekaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Kaydet</div></div></fieldset></div>";
}
if((a & 2048) !== 0)
{
b7+= "<option value='21' style='text-align: left;'>Oda Ayarlar�</option>";
An7+= "<div id='odaayar' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDisX adminDis'><legend> Oda Ayarlar� </legend><div id='odaadidis' class='FGenY'><div class='FGenY50'>Oda Ad� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ayarodaadi' name='ayarodaadi'></div></div><div id='ayarrdyurldis' class='FGenY'><div class='FGenY50'>Radyo URL :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ayarrdyurl' name='ayarrdyurl'></div></div><div id='ayarodabaslikdis' class='FGenY'><div class='FGenY50'>Oda Ba�l��� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ayarbaslik' name='ayarbaslik'></div></div><div id='ayarseolinkdis' class='FGenY'><div class='FGenY50'>Seo Linki :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ayarseolink' name='ayarseolink'></div></div><div class='FGenY'><div class='FGenY50'>Lobide Giri� ��k��lar� G�ster :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ayargiriscikisgoster' name='ayargiriscikisgoster'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>Lobide Sadece Prem. �yeler Konu�abilir :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ayargolduyekonusl' name='ayargolduyekonusl'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>�zelde Sadece Prem. �yeler Konu�abilir :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ayargolduyekonuso' name='ayargolduyekonuso'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>Masada Sadece Prem. �yeler Konu�abilir :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ayargolduyekonusm' name='ayargolduyekonusm'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>Lobi Sohbeti :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='sohbetkapali' name='ayarsohbetkapali'><option value='0'>A��k</option><option value='1'>Kapal�</option></select></div></div><div class='FGenY'><div class='FGenY50'>Odaya Giri� Puan� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ayargirispuan' name='ayargirispuan'></div></div><div class='FGenY'><div class='FGenY50'>Minimum Konu�ma Puan� (L) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ayarkonusmapuan' name='ayarkonusmapuan'></div></div><div class='FGenY'><div class='FGenY50'>Minimum Konu�ma Puan� (O) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ayarkonusmapuanozel' name='ayarkonusmapuanozel'></div></div><div class='FGenY'><div class='FGenY50'>Minimum Konu�ma Puan� (M) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ayarkonusmapuanmasa' name='ayarkonusmapuanmasa'></div></div><div class='FGenY'><div class='FGenY50'>Minimum Masa A�ma Puan� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ayarmasaacpuan' name='ayarmasaacpuan'></div></div><div class='FGenY'><div class='FGenY50'>Minimum Masa Oturma Puan� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ayarmasagirpuan' name='ayarmasagirpuan'></div></div><div class='FGenY'><div class='FGenY50'>Minimum Masa �zleme Puan� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ayarmasaizlepuan' name='ayarmasaizlepuan'></div></div><div class='FormAyarLbl FGenX'><label>Lobi Oda Logosu :</label><div class='FGenXIc'><select class='Hand OrtaFont Mtr54' id='ayarodalogo' name='odalogo'></select></div></div><div class='FGenY'><div id='kaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Oda Ayarlar�n� Kaydet</div></div></fieldset></div>";
}
if((a & 33554432) !== 0)
{
b7+= "<option value='16' style='text-align: left;'>Flood Ayarlar�</option>";
An7+= "<div id='adminfldislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDisX adminDis'><legend> Flood Ayarlar� </legend><div class='FGenY'><div class='FGenY50'>Ka� Defa (�.M.) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='omk1' name='omk1'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Saniye ��inde (�.M.) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='omk2' name='omk2'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Saniye Block (�.M.) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='omk3' name='omk3'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Defa (M.M.) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='mmk1' name='mmk1'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Saniye ��inde (M.M.) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='mmk2' name='mmk2'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Saniye Block (M.M.) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='mmk3' name='mmk3'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Defa (L.M.) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='lmk1' name='lmk1'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Saniye ��inde (L.M.) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='lmk2' name='lmk2'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Saniye Block (L.M.) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='lmk3' name='lmk3'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Defa (Ismr.Nick) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ink1' name='ink1'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Saniye ��inde (Ismr.Nick) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ink2' name='ink2'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Saniye Block (Ismr.Nick) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ink3' name='ink3'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Defa (Ismr.Masa) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='imk1' name='imk1'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Saniye ��inde (Ismr.Masa) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='imk2' name='imk2'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Saniye Block (Ismr.Masa) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='imk3' name='imk3'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Defa (Ismr.Lobi) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ilk1' name='ilk1'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Saniye ��inde (Ismr.Lobi) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ilk2' name='ilk2'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Saniye Block (Ismr.Lobi) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ilk3' name='ilk3'></div></div><div class='FGenY'><div class='FGenY50'>Ka� Dakika ��inde (Avatar) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='avk1' name='avk1'></div></div><div class='FGenY'><div id='kaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Flood Ayarlar�n� Kaydet</div></div></fieldset></div>";
b7+= "<option value='17' style='text-align: left;'>Ismarlama Listesi</option>";
An7+= "<div id='adminismrlislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDis'><legend>Ismarlama Listesi</legend><div class='FGenY'><select class='FGenY OrtaFont' id='ismarlalistesix' size='15' style='height: auto !important; border: 1px solid;'></select></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='listeyialbuton' class='FGenY100 butonYesil butonText defButon'>Listeyi Al</div></div></fieldset><fieldset id='formismarladuzenle' class='adminDis' style='display: none;'><legend>D�zenle/D�zenle</legend><div id='indexnumara' style='display: none;'>0</div><div id='ekleyenDiv' class='FormAyarLbl FGenX'><label>�sim: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='ismarlaisim' name='ismarlaisim' disabled=''></div></div><div class='FormAyarLbl FGenX'><label>Lobi Puan�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='ismarlalp' name='ismarlalp'></div></div><div class='FormAyarLbl FGenX'><label>Lobi Nick Puan�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='ismarlalnp' name='ismarlalnp'></div></div><div class='FormAyarLbl FGenX'><label>Masa Puan�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='ismarlamp' name='ismarlamp'></div></div><div class='FormAyarLbl FGenX'><label>Masa Nick Puan�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='ismarlamnp' name='ismarlamnp'></div></div><div class='FormAyarLbl FGenX'><label>�zel Puan�: </label><div class='FGenXIc'><input class='OrtaFont Mtr54' id='ismarlaop' name='ismarlaop'></div></div><div class='FGenY'><div id='ismarlakaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Kaydet</div></div></fieldset></div>";
An7+="<div id='adminbtkislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDisX adminDis'><legend> Batak Ayarlar� </legend><div class='FGenY'><div class='FGenY50'>Masa Say�lar� (EL) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='masapuanlarbt' name='masapuanlarbt'></div></div><div class='FGenY'><div class='FGenY50'>D�ello Puanlar� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='masaduellopuanlaribt' name='masaduellopuanlaribt'></div></div><div class='FGenY'><div class='FGenY50'>Normal Masa S�resi (sn) :</div><div class='FGenY50'><input class='FGenY Mtr54' type='number' min='1' max='180' step='1' id='kartatimsure' name='kartatimsure'></div></div><div class='FGenY'><div class='FGenY50'>H�zl� Masa S�resi (sn) :</div><div class='FGenY50'><input class='FGenY Mtr54' type='number' min='1' max='180' step='1' id='kartatimsure_fast' name='kartatimsure_fast'></div></div><div class='FGenY'><div class='FGenY50'>Yava� Masa S�resi (sn) :</div><div class='FGenY50'><input class='FGenY Mtr54' type='number' min='1' max='180' step='1' id='kartatimsure_slow' name='kartatimsure_slow'></div></div><div class='FGenY'><div class='FGenY50'>Al�r Se�im S�resi :</div><div class='FGenY50'><input class='FGenY Mtr54' id='alirsecimsn' name='alirsecimsn'></div></div><div class='FGenY'><div class='FGenY50'>Koz Se�im S�resi :</div><div class='FGenY50'><input class='FGenY Mtr54' id='kozsecimsn' name='kozsecimsn'></div></div><div class='FGenY'><div class='FGenY50'>Botlar Koz S�yleyebilir Mi :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='botkozsoyle' name='botkozsoyle'><option value='0'>S�yleyemez</option><option value='1'>S�yleyebilir</option></select></div></div><div class='FGenY'><div class='FGenY50'>Oto Koz Se�im �nceli�i :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='otokozseconc' name='otokozseconc'><option value='0'>Kart Toplam�</option><option value='1'>Kart Adeti</option></select></div></div><div class='FGenY'><div class='FGenY50'>Koz ma�ada, el almaz denildi�inde batma ayar� : </div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='elalmazyanayari' name='elalmazyanayari'><option value='0'>Al�rsa Batar</option><option value='1'>Yan 3 batar</option></select></div></div><div class='FGenY'><div class='FGenY50'>Ayn� IP ile Oyun Ba�latma :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ipkoruma' name='ipkoruma'><option value='0'>IP Koruma Kapal�</option><option value='1'>Yan yana ba�lat�lamaz</option><option value='2'>Rakip olarak ba�lat�lamaz</option></select></div></div><div class='FGenY'><div class='FGenY50'>Joker Oyuncu :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='jokeroyun' name='jokeroyun'><option value='1'>A��k</option><option value='0'>Kapal�</option></select></div></div><div class='FGenY'><div class='FGenY50'>Batak El -> Puan Katsay�s� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='batakpuankatsayi' name='batakpuankatsayi'><option value='10' style='text-align: left;'>10</option><option value='20' style='text-align: left;'>20</option><option value='30' style='text-align: left;'>30</option><option value='40' style='text-align: left;'>40</option><option value='50' style='text-align: left;'>50</option><option value='60' style='text-align: left;'>60</option><option value='70' style='text-align: left;'>70</option><option value='80' style='text-align: left;'>80</option><option value='90' style='text-align: left;'>90</option><option value='100' style='text-align: left;'>100</option><option value='200' style='text-align: left;'>200</option><option value='300' style='text-align: left;'>300</option><option value='400' style='text-align: left;'>400</option><option value='500' style='text-align: left;'>500</option><option value='600' style='text-align: left;'>600</option><option value='700' style='text-align: left;'>700</option><option value='800' style='text-align: left;'>800</option><option value='900' style='text-align: left;'>900</option><option value='1000' style='text-align: left;'>1000</option><option value='1100' style='text-align: left;'>1100</option><option value='1200' style='text-align: left;'>1200</option><option value='1300' style='text-align: left;'>1300</option><option value='1400' style='text-align: left;'>1400</option><option value='1500' style='text-align: left;'>1500</option><option value='1600' style='text-align: left;'>1600</option><option value='1700' style='text-align: left;'>1700</option><option value='1800' style='text-align: left;'>1800</option><option value='1900' style='text-align: left;'>1900</option><option value='2000' style='text-align: left;'>2000</option><option value='2100' style='text-align: left;'>2100</option><option value='2200' style='text-align: left;'>2200</option><option value='2300' style='text-align: left;'>2300</option><option value='2400' style='text-align: left;'>2400</option><option value='2500' style='text-align: left;'>2500</option><option value='2600' style='text-align: left;'>2600</option><option value='2700' style='text-align: left;'>2700</option><option value='2800' style='text-align: left;'>2800</option><option value='2900' style='text-align: left;'>2900</option><option value='3000' style='text-align: left;'>3000</option><option value='3100' style='text-align: left;'>3100</option><option value='3200' style='text-align: left;'>3200</option><option value='3300' style='text-align: left;'>3300</option><option value='3400' style='text-align: left;'>3400</option><option value='3500' style='text-align: left;'>3500</option><option value='3600' style='text-align: left;'>3600</option><option value='3700' style='text-align: left;'>3700</option><option value='3800' style='text-align: left;'>3800</option><option value='3900' style='text-align: left;'>3900</option><option value='4000' style='text-align: left;'>4000</option></select></div></div><div class='FGenY'><div id='kaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Batak Ayarlar�n� Kaydet</div></div></fieldset></div>";
b7+= "<option value='180' style='text-align: left;'>Batak Ayarlar�</option>";
b7+= "<option value='18' style='text-align: left;'>Okey Ayarlar�</option>";
// MTR101_ADMIN_V21
if(window.Mtr101 && lobiOyunIzinli("101")){b7+="<option value='18101'>101 Ayarlar\u0131</option>";An7+=window.Mtr101.adminMarkup();}
if(window.MtrPisti && lobiOyunIzinli("PST")){b7+="<option value='18102'>Pi\u015fti Ayarlar\u0131</option>";An7+=window.MtrPisti.adminMarkup();}
if(window.MtrTavla && lobiOyunIzinli("TAV")){b7+="<option value='18103'>Tavla Ayarlar\u0131</option>";An7+=window.MtrTavla.adminMarkup();}
An7+="<div id='adminokyislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDisX adminDis'><legend> Okey Ayarlar� </legend><div class='FGenY'><div class='FGenY50'>Masa Say�lar� (EL) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='masapuanlarok' name='masapuanlarok'></div></div><div class='FGenY'><div class='FGenY50'>D�ello Puanlar� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='masaduellopuanlariok' name='masaduellopuanlariok'></div></div><div class='FGenY'><div class='FGenY50'>Normal Masa S�resi (sn) :</div><div class='FGenY50'><input class='FGenY Mtr54' type='number' min='1' max='180' step='1' id='tasatimsure' name='tasatimsure'></div></div><div class='FGenY'><div class='FGenY50'>H�zl� Masa S�resi (sn) :</div><div class='FGenY50'><input class='FGenY Mtr54' type='number' min='1' max='180' step='1' id='tasatimsure_fast' name='tasatimsure_fast'></div></div><div class='FGenY'><div class='FGenY50'>Yava� Masa S�resi (sn) :</div><div class='FGenY50'><input class='FGenY Mtr54' type='number' min='1' max='180' step='1' id='tasatimsure_slow' name='tasatimsure_slow'></div></div><div class='FGenY'><div class='FGenY50'>Rakip Ta� Korumas� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='rakiptaskoruma' name='rakiptaskoruma'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>Ayn� IP ile Oyun Ba�latma :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ipkoruma' name='ipkoruma'><option value='0'>IP Koruma Kapal�</option><option value='1'>Yan yana ba�lat�lamaz</option><option value='2'>Rakip olarak ba�lat�lamaz</option></select></div></div><div class='FGenY'><div class='FGenY50'>Ayn� IP ile Oyun (E�li) Ba�latma :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ipkorumaes' name='ipkorumaes'><option value='0'>IP Koruma Kapal�</option><option value='1'>Rakip olarak ba�lat�lamaz</option><option value='2'>Rakip &amp; E�li olarak ba�lat�lamaz</option></select></div></div><div class='FGenY'><div class='FGenY50'>E�li oyun bot korumas� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='eslibotkoruma' name='eslibotkoruma'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>Joker Oyuncu :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='jokeroyun' name='jokeroyun'><option value='1'>A��k</option><option value='0'>Kapal�</option></select></div></div><div class='FGenY'><div class='FGenY50'>Oto Ta� At�m Ayar� (Kull) :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='otorand' name='otorand'><option value='0'>Son �ekileni At</option><option value='1'>Rastgele At</option></select></div></div><div class='FGenY'><div class='FGenY50'>Oto Ta� At�m Ayar� (Bot) :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='otorandbot' name='otorandbot'><option value='0'>Al�nan� At</option><option value='1'>Rastgele At</option></select></div></div><div class='FGenY'><div class='FGenY50'>Ta� da��t�m� esnas�nda botlara okey da��t�labilsin mi? :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='botlaraokeydagit' name='botlaraokeydagit'><option value='0'>Hay�r</option><option value='1'>Evet</option></select></div></div><div class='FGenY'><div class='FGenY50'>El Oynanmazsa (Ka� Kez) Ayar� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='otomasakackez' name='otomasakackez'><option value='0'>Kapal�</option><option value='2'>2</option><option value='3'>3</option><option value='4'>4</option></select></div></div><div class='FGenY'><div class='FGenY50'>El Oynanmazsa (Ne Yap�laca��) Ayar� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='otomasaneyap' name='otomasaneyap'><option value='0'>Oto Pilota Al</option><option value='1'>Masadan At</option></select></div></div><div class='FGenY'><div class='FGenY50'>Rastgelelik algoritmas� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='rastgelealg' name='rastgelealg'><option value='0'>Sistem</option><option value='1'>Arc4</option></select></div></div><div class='FGenY'><div id='kaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Okey Ayarlar�n� Kaydet</div></div></fieldset></div>";
b7+= "<option value='19' style='text-align: left;'>Oyun Ayarlar�</option>";
An7+= "<div id='adminoynislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDisX adminDis'><legend> Oyun Ayarlar� </legend><div class='FGenY'><div class='FGenY50'>Geri Oturma S�resi :</div><div class='FGenY50'><input class='FGenY Mtr54' id='gerioturmasure' name='gerioturmasure'></div></div><div class='FGenY'><div class='FGenY50'>Yar�m B�rakana At�lacak Ban Dakikas� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='bandakika' name='bandakika'></div></div><div class='FGenY'><div class='FGenY50'>Masa Ba�lama S�resi :</div><div class='FGenY50'><input class='FGenY Mtr54' id='masabaslamasure' name='masabaslamasure'></div></div><div class='FGenY'><div class='FGenY50'>Max Masa �zleme Say�s� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='maxmasaizle' name='maxmasaizle'></div></div><div class='FGenY'><div class='FGenY50'>Max (Kull) Masa �zleme Say�s� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='maxmasaizlek' name='maxmasaizlek'></div></div><div class='FGenY'><div class='FGenY50'>Max (Admin) Masa �zleme Say�s� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='maxmasaizlea' name='maxmasaizlea'></div></div><div class='FGenY'><div class='FGenY50'>Max Sat�r Say�s� (Kull) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='maxsatirk' name='maxsatirk'></div></div><div class='FGenY'><div class='FGenY50'>Max Sat�r Say�s� (Admin) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='maxsatira' name='maxsatira'></div></div><div class='FGenY'><div class='FGenY50'>Salon Admin Di�er Oda Log Yetki :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='admbulungor' name='admbulungor'><option value='0'>G�rmesin</option><option value='1'>G�rs�n</option></select></div></div><div class='FGenY'><div class='FGenY50'>B�L�NMEYEN Utf Davran��� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='kullutftip' name='kullutftip'><option value='0'>! Yerine _ �evirisi Yap</option><option value='1'>Grup yerine ? kullan</option></select></div></div><div class='FGenY'><div class='FGenY50'>�ik�yet Sistemi :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='sikayetsistemi' name='sikayetsistemi'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>Masa Puan Katsay�s� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='puankatsayi' name='puankatsayi'><option value='10' style='text-align: left;'>10</option><option value='20' style='text-align: left;'>20</option><option value='30' style='text-align: left;'>30</option><option value='40' style='text-align: left;'>40</option><option value='50' style='text-align: left;'>50</option><option value='60' style='text-align: left;'>60</option><option value='70' style='text-align: left;'>70</option><option value='80' style='text-align: left;'>80</option><option value='90' style='text-align: left;'>90</option><option value='100' style='text-align: left;'>100</option><option value='200' style='text-align: left;'>200</option><option value='300' style='text-align: left;'>300</option><option value='400' style='text-align: left;'>400</option><option value='500' style='text-align: left;'>500</option><option value='600' style='text-align: left;'>600</option><option value='700' style='text-align: left;'>700</option><option value='800' style='text-align: left;'>800</option><option value='900' style='text-align: left;'>900</option><option value='1000' style='text-align: left;'>1000</option><option value='1100' style='text-align: left;'>1100</option><option value='1200' style='text-align: left;'>1200</option><option value='1300' style='text-align: left;'>1300</option><option value='1400' style='text-align: left;'>1400</option><option value='1500' style='text-align: left;'>1500</option><option value='1600' style='text-align: left;'>1600</option><option value='1700' style='text-align: left;'>1700</option><option value='1800' style='text-align: left;'>1800</option><option value='1900' style='text-align: left;'>1900</option><option value='2000' style='text-align: left;'>2000</option><option value='2100' style='text-align: left;'>2100</option><option value='2200' style='text-align: left;'>2200</option><option value='2300' style='text-align: left;'>2300</option><option value='2400' style='text-align: left;'>2400</option><option value='2500' style='text-align: left;'>2500</option><option value='2600' style='text-align: left;'>2600</option><option value='2700' style='text-align: left;'>2700</option><option value='2800' style='text-align: left;'>2800</option><option value='2900' style='text-align: left;'>2900</option><option value='3000' style='text-align: left;'>3000</option><option value='3100' style='text-align: left;'>3100</option><option value='3200' style='text-align: left;'>3200</option><option value='3300' style='text-align: left;'>3300</option><option value='3400' style='text-align: left;'>3400</option><option value='3500' style='text-align: left;'>3500</option><option value='3600' style='text-align: left;'>3600</option><option value='3700' style='text-align: left;'>3700</option><option value='3800' style='text-align: left;'>3800</option><option value='3900' style='text-align: left;'>3900</option><option value='4000' style='text-align: left;'>4000</option></select></div></div><div class='FGenY'><div class='FGenY50'>Ismarlama (�zel) :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ismarlaozel' name='ismarlaozel'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>Ismarlama (Masa) :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ismarlamasa' name='ismarlamasa'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>Ismarlama (Lobi) :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ismarlalobi' name='ismarlalobi'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>Gold �yeler �ki Kat� Puan Als�n :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ikikatgold' name='ikikatgold'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>Y�neticiler �ki Kat� Puan Als�n :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ikikatyonetici' name='ikikatyonetici'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div id='kaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Oyun Ayarlar�n� Kaydet</div></div></fieldset></div>";
b7+= "<option value='20' style='text-align: left;'>Server Ayarlar�</option>";
An7+= "<div id='adminsrvislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDisX adminDis'><legend> Server Ayarlar� </legend><div class='FGenY'><div class='FGenY50'>Ping Frekans s�resi (sn) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='pingfrq' name='pingfrq'></div></div><div class='FGenY'><div class='FGenY50'>Ping Zaman A��m� S�resi (sn) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='pingtmt' name='pingtmt'></div></div><div class='FGenY'><div class='FGenY50'>G�venlik Resmi Karakter Say�s� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='gvnkrktrsy' name='gvnkrktrsy'></div></div><div class='FGenY'><div class='FGenY50'>G�venlik Resmi Karakter Rengi :</div><div class='FGenY50'><div class='FormAyarLbl FGenX'><div id='gvnkrktrrnkx' style='float: right;' class='IconK'>&nbsp;</div><div class='FGenXIc'><input class='FGenY Mtr54' id='gvnkrktrrnk' name='gvnkrktrrnk'></div></div></div></div><div class='FGenY'><div class='FGenY50'>Ayn� Mailden Ka� Adet Kay�t :</div><div class='FGenY50'><input class='FGenY Mtr54' id='aynimailadet' name='aynimailadet'></div></div><div class='FGenY'><div class='FGenY50'>Operlar i�in Max Ban G�n Say�s� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='oprmaxgun' name='oprmaxgun'></div></div><div class='FGenY'><div class='FGenY50'>Adminler i�in Max Ban G�n Say�s� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='admmaxgun' name='admmaxgun'></div></div><div class='FGenY'><div class='FGenY50'>Her IPden ayn� anda ba�l. ki�i say�s� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='mxprip' name='mxprip'></div></div><div class='FGenY'><div class='FGenY50'>Kullan�c� max. mesaj uzunlu�u :</div><div class='FGenY50'><input class='FGenY Mtr54' id='maxmsg' name='maxmsg'></div></div><div class='FGenY'><div class='FGenY50'>Admin max. mesaj uzunlu�u :</div><div class='FGenY50'><input class='FGenY Mtr54' id='maxmsgadm' name='maxmsgadm'></div></div><div class='FGenY'><div class='FGenY50'>Admin Paneli max arama (Vt) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='maxsonucvt' name='maxsonucvt'></div></div><div class='FGenY'><div class='FGenY50'>Admin Paneli max arama (Statik) :</div><div class='FGenY50'><input class='FGenY Mtr54' id='maxsonucst' name='maxsonucst'></div></div><div class='FGenY'><div class='FGenY50'>Nick zaman a��m� s�resi :</div><div class='FGenY50'><input class='FGenY Mtr54' id='expiresure' name='expiresure'></div></div><div class='FGenY'><div class='FGenY50'>Kay�tta Onay Modu :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='onaymd' name='onaymd'><option value='0'>Kapal�</option><option value='1'>Admin Onay�</option><option value='2'>Mail Onay�</option></select></div></div><div class='FGenY'><div class='FGenY50'>Misafir Giri�i :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='misafirgrs' name='misafirgrs'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>Nicklerin ilk karakteri say� olamaz :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='nckbaslasy' name='nckbaslasy'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>Nickler i�in en az 1 karakter �art m� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='nckenaz1krktr' name='nckenaz1krktr'><option value='0'>�art De�il</option><option value='1'>�art</option></select></div></div><div class='FGenY'><div class='FGenY50'>S�resi yakla�an admin/gold g�n listeleme ayar� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='yaklasanadmingunl' name='yaklasanadmingunl'><option value='1' style='text-align: left;'> 1 </option><option value='2' style='text-align: left;'> 2 </option><option value='3' style='text-align: left;'> 3 </option><option value='4' style='text-align: left;'> 4 </option><option value='5' style='text-align: left;'> 5 </option><option value='6' style='text-align: left;'> 6 </option><option value='7' style='text-align: left;'> 7 </option></select></div></div><div class='FGenY'><div class='FGenY50'>S�resi yakla�an admin g�n ayar� (Giri� Uyar�s�) :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='yaklasanadmingunu' name='yaklasanadmingunu'><option value='0' style='text-align: left;'>Kapal�</option><option value='1' style='text-align: left;'> 1 </option><option value='2' style='text-align: left;'> 2 </option><option value='3' style='text-align: left;'> 3 </option><option value='4' style='text-align: left;'> 4 </option><option value='5' style='text-align: left;'> 5 </option><option value='6' style='text-align: left;'> 6 </option><option value='7' style='text-align: left;'> 7 </option></select></div></div><div class='FGenY'><div class='FGenY50'>S�reli goldlara, s�releri yakla�t���nda giri�te uyar� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='yaklasangoldgun' name='yaklasangoldgun'><option value='0' style='text-align: left;'>Kapal�</option><option value='1' style='text-align: left;'> 1 </option><option value='2' style='text-align: left;'> 2 </option><option value='3' style='text-align: left;'> 3 </option><option value='4' style='text-align: left;'> 4 </option><option value='5' style='text-align: left;'> 5 </option><option value='6' style='text-align: left;'> 6 </option><option value='7' style='text-align: left;'> 7 </option></select></div></div><div class='FGenY'><div class='FGenY50'>Oyuna ba�l� y�neticiler �zel engelden muaf m� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='yoneticiengelmuaf' name='yoneticiengelmuaf'><option value='0'>Hay�r</option><option value='1'>Muaf</option></select></div></div><div class='FGenY'><div class='FGenY50'>Renkler sadece y�netici ve goldlara atanabilir :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='renksadecegold' name='renksadecegold'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div id='kaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Server Ayarlar�n� Kaydet</div></div></fieldset></div>";
b7+= "<option value='201' style='text-align: left;'>�ark Ayarlar�</option>";
An7+= "<div id='admincarkislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDisX adminDis'><legend> �ark Ayarlar� </legend><div class='FGenY'><div class='FGenY50'>�ark �evirme sistemi a��k m�? :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='carksysa0' name='carksysa0'><option value='0'>Kapal�</option><option value='1'>Herkese A��k</option><option value='2'>Sadece Gold & Yetkili</option></select></div></div><div class='FGenY'><div class='FGenY50'>�ark Puan� #1 :</div><div class='FGenY50'><input class='FGenY Mtr54' id='carksysp0' name='carksysp0'></div></div><div class='FGenY'><div class='FGenY50'>�ark Puan� #2 :</div><div class='FGenY50'><input class='FGenY Mtr54' id='carksysp1' name='carksysp1'></div></div><div class='FGenY'><div class='FGenY50'>�ark Puan� #3 :</div><div class='FGenY50'><input class='FGenY Mtr54' id='carksysp2' name='carksysp2'></div></div><div class='FGenY'><div class='FGenY50'>�ark Puan� #4 :</div><div class='FGenY50'><input class='FGenY Mtr54' id='carksysp3' name='carksysp3'></div></div><div class='FGenY'><div class='FGenY50'>�ark Puan� #5 :</div><div class='FGenY50'><input class='FGenY Mtr54' id='carksysp4' name='carksysp4'></div></div><div class='FGenY'><div class='FGenY50'>�ark Puan� #6 :</div><div class='FGenY50'><input class='FGenY Mtr54' id='carksysp5' name='carksysp5'></div></div><div class='FGenY'><div id='kaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>�ark Ayarlar�n� Kaydet</div></div></fieldset></div>";
b7+= "<option value='202' style='text-align: left;'>D�ello Ayarlar�</option>";
An7+= "<div id='duelloayar' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDisX adminDis'><legend> D�ello Ayarlar� </legend><div class='FGenY'><div class='FGenY50'>D�ello Sistemi A��k M� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='duellosistemi' name='duellosistemi'><option value='0'>Kapal�</option><option value='1'>Sadece Gold & Yetkili</option><option value='2'>Herkes</option></select></div></div><div class='FGenY'><div class='FGenY50'>Minimum Puan :</div><div class='FGenY50'><input class='FGenY Mtr54' id='mindpuan' name='mindpuan'></div></div><div class='FGenY'><div class='FGenY50'>Gold �yeler �ki Kat� Puan Als�n :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ikikatgold' name='ikikatgold'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>Y�neticiler �ki Kat� Puan Als�n :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='ikikatyonetici' name='ikikatyonetici'><option value='0'>Kapal�</option><option value='1'>A��k</option></select></div></div><div class='FGenY'><div class='FGenY50'>D�ello Masas�na Oturunca Uyar� :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='giristeuyar' name='giristeuyar'><option value='0'>Hay�r</option><option value='1'>Evet</option></select></div></div><div class='FGenY'><div class='FGenY50'>D�ello Masas� Ba�lad���nda D�ello M�zi�i �al :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='obsescal' name='obsescal'><option value='0'>Hay�r</option><option value='1'>Evet</option></select></div></div><div class='FGenY'><div class='FGenY50'>Oto Ta� At�m Ayar� (Kull) :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='otorand' name='otorand'><option value='0'>Son �ekileni At</option><option value='1'>Rastgele At</option></select></div></div><div class='FGenY'><div class='FGenY50'>Oto Ta� At�m Ayar� (Bot) :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='otorandbot' name='otorandbot'><option value='0'>Al�nan� At</option><option value='1'>Rastgele At</option></select></div></div><div class='FGenY'><div id='kaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>D�ello Ayarlar�n� Kaydet</div></div></fieldset></div>";
b7+= "<option value='203' style='text-align: left;'>Resim G�nderim Ayarlar�</option>";
An7+= "<div id='resimayar' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDisX adminDis'><legend> Resim G�nderim Ayarlar� </legend><div class='FGenY'><div class='FGenY50'>Resim G�nderim - Lobi :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='resgonderl' name='resgonderl'><option value='0'>Kapal�</option><option value='1'>Sadece Gold & Yetkili</option><option value='2'>Sadece Yetkililer</option><option value='3'>Herkes</option></select></div></div><div class='FGenY'><div class='FGenY50'>Resim G�nderim - Masa :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='resgonderm' name='resgonderm'><option value='0'>Kapal�</option><option value='1'>Sadece Gold & Yetkili</option><option value='2'>Sadece Yetkililer</option><option value='3'>Herkes</option></select></div></div><div class='FGenY'><div class='FGenY50'>Resim G�nderim - �zel :</div><div class='FGenY50'><select class='Hand OrtaFont FGenY Mtr54' id='resgondero' name='resgondero'><option value='0'>Kapal�</option><option value='1'>Sadece Gold & Yetkili</option><option value='2'>Sadece Yetkililer</option><option value='3'>Herkes</option></select></div></div><div class='FGenY'><div class='FGenY50'>Resim G�nderim Block (Sn) - Lobi :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ressnl' name='ressnl'></div></div><div class='FGenY'><div class='FGenY50'>Resim G�nderim Block (Sn) - Masa :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ressnm' name='ressnm'></div></div><div class='FGenY'><div class='FGenY50'>Resim G�nderim Block (Sn) - �zel :</div><div class='FGenY50'><input class='FGenY Mtr54' id='ressno' name='ressno'></div></div><div class='FGenY'><div class='FGenY50'>Resim G�nderim Minimum Puan S�n�r� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='rminpuan' name='rminpuan'></div></div><div class='FGenY'><div id='kaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Resim G�nderim Ayarlar�n� Kaydet</div></div></fieldset></div>";
if(modulAcik('TRN')) {
b7+= "<option value='25' style='text-align:left'>\u{1F3C6} Otomatik Turnuvalar</option>";
An7+= '<div id="turnuvaayar" class="trn-admin OrtaFont">'+
'<div class="trn-head"><span>\u{1F3C6} Turnuva Y�netimi</span><small>Programla � Otomatik e�le�tir � �ampiyonu belirle</small></div>'+
'<div class="trn-admin-grid"><fieldset class="adminDis"><legend>Turnuva Programlar�</legend><select id="tr_liste" size="12" class="FGenY OrtaFont trn-select-list"></select><div class="trn-actions"><button type="button" id="tr_yenile" class="btn btn-outline-primary btn-sm">Yenile</button><button type="button" id="tr_yeni" class="btn btn-outline-secondary btn-sm">Yeni</button><button type="button" id="tr_sil" class="btn btn-outline-danger btn-sm">Sil</button></div><div class="trn-hint">Tarih bir defal�k ba�lang�c�, se�ili g�nler ise haftal�k tekrar� belirler. Aktif turnuva devam ederken de�i�tirilemez.</div></fieldset>'+
'<fieldset class="adminDis"><legend>Turnuva Ayarlar�</legend><div class="trn-form">'+
'<label>Turnuva ad�<input id="tr_ad" maxlength="100" placeholder="�rn. Ak�am �ampiyonas�" class="Mtr54" type="text"></label>'+
'<div class="trn-two"><label>�lk tarih<input id="tr_tarih" class="Mtr54" type="date"></label><label>Saat<input id="tr_saat" class="Mtr54" type="time" value="20:00"></label></div>'+
'<div class="trn-two"><label>Oyun<select id="tr_oyun" class="Mtr54"></select></label><label>Kontenjan<input id="tr_katilimci" class="Mtr54" type="number" min="4" max="512" value="64"></label></div>'+
'<div class="trn-two"><label>Masa t�r�<select id="tr_esli" class="Mtr54"><option value="0">E�siz (2 ki�i)</option><option value="1">E�li (2 tak�m)</option><option value="2">T�m� (rastgele)</option></select></label><label>El say�s� (bo�sa 10)<input id="tr_el" class="Mtr54" type="number" min="0" max="9999" value="10"></label></div>'+
'<div class="trn-two"><label>Masa h�z�<select id="tr_hiz" class="Mtr54"><option value="0">Normal</option><option value="1">Yava�</option><option value="2">H�zl�</option></select></label>'+
'<label>Masa sohbeti<select id="tr_sohbet" class="Mtr54"><option value="1">A��k</option><option value="0">Kapal�</option></select></label></div>'+
'<div class="trn-two" id="tr_batak_tipi_satir" style="display:none"><label>Batak oyun t�r�<select id="tr_batak_tipi" class="Mtr54"><option value="0">�haleli</option><option value="1">�hale (Art�rmal�)</option><option value="2">Koz Ma�a</option><option value="3">Otomatik (eski sistem)</option></select></label></div>'+
'<div class="trn-two"><label>Renk<select id="tr_renkli" class="Mtr54"><option value="0">Renksiz</option><option value="1">Renkli</option><option value="2">T�m� (rastgele)</option></select></label><label>G�sterge<select id="tr_gostergeli" class="Mtr54"><option value="0">G�stergesiz</option><option value="1">G�stergeli</option><option value="2">T�m� (rastgele)</option></select></label></div>'+
'<div class="trn-caption">Hangi g�nler? (Hi�biri: yaln�z se�ilen tarih)</div><div class="trn-gunler">'+
'<label><input type="checkbox" id="tr_gun0"> Pazar</label><label><input type="checkbox" id="tr_gun1"> Pzt</label><label><input type="checkbox" id="tr_gun2"> Sal�</label><label><input type="checkbox" id="tr_gun3"> �ar</label><label><input type="checkbox" id="tr_gun4"> Per</label><label><input type="checkbox" id="tr_gun5"> Cuma</label><label><input type="checkbox" id="tr_gun6"> Cmt</label>'+'</div>'+
'<label class="trn-aktif"><input type="checkbox" id="tr_aktif" checked> Turnuva program� aktif</label></div>'+
'<div class="trn-actions"><button type="button" id="tr_ekle" class="btn btn-success">Yeni Turnuva Ekle</button><button type="button" id="tr_guncelle" class="btn btn-primary">Se�ileni G�ncelle</button></div></fieldset></div>'+
'<div class="trn-izle-head"><b>\u{1f4e1} Canl� Turnuva Takibi</b><button type="button" id="tr_izle_yenile" class="btn btn-sm btn-outline-primary">Yenile</button></div>'+
'<div id="tr_izle_ozet" class="trn-izle-ozet">�zlemek i�in turnuva program� se�in.</div>'+
'<div class="trn-izle-grid"><div><h6>E�le�meler / Masalar</h6><div id="tr_izle_eslesme" class="trn-izle-liste"></div></div>'+
'<div><h6>Canl� Olaylar</h6><div id="tr_izle_olay" class="trn-izle-liste"></div></div></div></div>';
}
if (modulAcik('ETK')) {
b7+= "<option value='204' style='text-align: left;'>Etkinlik Listesi</option>";
An7+= "<div id='etkinlikayar' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDis'><legend>Etkinlik Listesi</legend><div class='FGenY'><select class='FGenY OrtaFont' id='etkinliklistesix' size='15' style='height: auto !important; border: 1px solid;'></select></div><div class='FGenY'><div id='sayinesne' class='FGenY OrtaFont'>&nbsp;</div></div><div style='text-align: right; padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='listeyialbuton' class='FGenY33 butonYesil butonText defButon'>Listeyi Al</div><div id='yenieklebuton' class='FGenY34Mr butonMavi butonText'>Yeni Ekle</div><div id='silbuton' class='FGenY33Mr butonKirmizi butonText'>Sil</div></div></fieldset><fieldset id='formetkinlikekle' class='adminDis'><legend>�yelik i�in Etkinlik Ekle/D�zenle</legend><div id='duzenlemodu' style='display: none;'>0</div><div class='FormAyarLbl FormSatirX' style='margin-top: 8px; margin-bottom: 8px;'><label>Oyun: </label><div class='FormSatirXIc'><select class='Hand OrtaFont Mtr54' id='etkoyunturu' name='etkoyunturu'><option value='0' selected>T�m�</option><option value='1'>Okey</option><option value='2'>Batak</option><option value='3'>101 Okey</option><option value='4'>Pi\u015fti</option><option value='5'>Tavla</option></select></div></div><div id='ekleyenDiv' class='FormAyarLbl FormSatirX'><label>Ekleyen: </label><div class='FormSatirXIc'><input class='OrtaFont Mtr54' id='etkinlikekleyen' name='etkinlikekleyen' disabled></div></div><div class='FormAyarLbl FormSatirX'><label>Saat: </label><div class='FormSatirXIc'><input class='OrtaFont Mtr54' id='saaetkinlik' name='saaetkinlik'></div></div><div class='FormAyarLbl FormSatirX' style='margin-top: 8px; margin-bottom: 8px;'><label>Ka� Saat Boyunca : </label><div class='FormSatirXIc'><select class='Hand OrtaFont Mtr54' id='etk2kacsaatlik' name='etk2kacsaatlik'><option value='1' selected>1</option><option value='2'>2</option><option value='3'>3</option><option value='4'>4</option><option value='5'>5</option></select></div></div><div class='FormAyarLbl FormSatirX' style='margin-top: 8px; margin-bottom: 8px;'><label>Puan Ayar� : </label><div class='FormSatirXIc'><select class='Hand OrtaFont Mtr54' id='etkpuanTuru' name='etkpuanTuru'><option value='kat' selected>Kat Puan</option><option value='arti'>+ Puan</option></select><input class='OrtaFont Mtr54' id='etkpuanDegeri' name='etkpuanDegeri' type='text' value='2' style=' margin-left: 10px;'></div></div><div style='margin-top: 6px; margin-bottom: 4px;' class='FGenY'>Hangi G�nler:</div><div class='FGenY50' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun0' id='etkgun0'> Pazar</label></div><div class='FGenY50Mr' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun1' id='etkgun1'> Pazartesi</label></div><div style='clear: both;'></div><div class='FGenY50' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun2' id='etkgun2'> Sal�</label></div><div class='FGenY50Mr' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun3' id='etkgun3'> �ar�amba</label></div><div style='clear: both;'></div><div class='FGenY50' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun4' id='etkgun4'> Per�embe</label></div><div class='FGenY50Mr' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun5' id='etkgun5'> Cuma</label></div><div style='clear: both;'></div><div class='FGenY' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'><input type='checkbox' class='OrtaFont' name='etkgun6' id='etkgun6'> Cumartesi</label></div><div style='clear: both; margin-top: 8px; margin-bottom: 4px;' class='FGenY'>Masa Ayarlar�:</div><div class='FGenY50' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'>E�li: <select class='Hand OrtaFont Mtr54' id='etkmasaesli' name='etkmasaesli'><option value='0' selected>T�m�</option><option value='1'>E�li</option><option value='2'>E�siz</option></select></label></div><div class='FGenY50Mr' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'>Renkli: <select class='Hand OrtaFont Mtr54' id='etkmasarenkli' name='etkmasarenkli'><option value='0' selected>T�m�</option><option value='1'>Renkli</option><option value='2'>Renksiz</option></select></label></div><div style='clear: both;'></div><div class='FGenY50' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'>G�sterge: <select class='Hand OrtaFont Mtr54' id='etkmasagosterge' name='etkmasagosterge'><option value='0' selected>T�m�</option><option value='1'>G�stergeli</option><option value='2'>G�stergesiz</option></select></label></div><div class='FGenY50Mr' style='margin-top: 2px; margin-bottom: 2px;'><label class='Hand'>Masa El: <select class='Hand OrtaFont Mtr54' id='etkmasael' name='etkmasael'><option value='0' selected>T�m�</option></select></label></div><div style='clear: both;height: 15px;'></div><div class='FGenY'><div id='etkinlikeklekaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>Kaydet</div></div></fieldset></div>";

}
b7+= "<option value='22' style='text-align: left;'>SMTP Ayarlar�</option>";
An7+= "<div id='smtpislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont'><fieldset class='adminDisX adminDis'><legend> Server Ayarlar� </legend><div class='FGenY'><div class='FGenY50'>Smtp Hostu :</div><div class='FGenY50'><input class='FGenY Mtr54' id='smtphost' name='smtphost'></div></div><div class='FGenY'><div class='FGenY50'>Smtp Kullan�c� Ad� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='smtpuser' name='smtpuser'></div></div><div class='FGenY'><div class='FGenY50'>Smtp �ifresi :</div><div class='FGenY50'><input class='FGenY Mtr54' id='smtppass' name='smtppass'></div></div><div class='FGenY'><div class='FGenY50'>Smtp Web Sitesi :</div><div class='FGenY50'><input class='FGenY Mtr54' id='smtpwebsite' name='smtpwebsite'></div></div><div class='FGenY'><div class='FGenY50'>Smtp Mail Ba�l��� :</div><div class='FGenY50'><input class='FGenY Mtr54' id='smtpbaslik' name='smtpbaslik'></div></div><div class='FGenY'><div class='FGenY50'>Smtp Portu :</div><div class='FGenY50'><input class='FGenY Mtr54' id='smtpport' name='smtpport'></div></div><div class='FGenY'><div class='FGenY50'>Smtp Auth Metodu :</div><div class='FGenY50'><select class='OrtaFont FGenY Mtr54' id='smtpauth' name='smtpauth'><option value='0'>Authsuz</option><option value='tls'>Tls</option><option value='ssl'>ssl</option></select></div></div><div class='FGenY'><div id='kaydetbuton' style='float: right;' class='FGenY50 butonMavi butonText'>SMTP Ayarlar�n� Kaydet</div></div></fieldset></div>";
b7+= "<option value='23' style='text-align: left;'>Di�er ��lemler</option>";
An7+= "<div id='admindigerislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont Secilebilir'><fieldset class='adminDisX adminDis'><div style=' padding-top: 4px; padding-bottom: 4px;' class='FGenY'><div id='grehashdbbuton' class='py-1 butonAdminOrtak  OrtaFont butonMavi butonText defButon'>Glb Rehash DB</div><div id='grehashoyunbuton' class='py-1 butonAdminOrtak  OrtaFont butonMavi butonText defButon'>Glb Rehash Conf</div><div id='clonetarabuton' class='py-1 butonAdminOrtak  OrtaFont butonMavi butonText defButon'>Clone Taramas�</div><div id='toppuan' class='py-1 butonAdminOrtak  OrtaFont butonMavi butonText defButont'>Toplu Puan Yolla(Online)</div><div id='knicksayi' class='py-1 butonAdminOrtak  OrtaFont butonMavi butonText defButon'>Kay�tl� Nick Say�s�</div><div id='logutemizle' class='py-1 butonAdminOrtak  OrtaFont butonMavi butonText defButont'>Logu Temizle</div><div class='FGenY33Mr'><label class='Hand OrtaFont' style='float: right;'><input type='checkbox' name='ScrollKaydir' id='ScrollKaydir' checked=''> Scroll Kayd�r</label></div></div><div class='FGenY'>��kt�:</div><div class='FGenY'><div name='ciktitxt' id='ciktitxt' class='Secilebilir' style='text-align: left; height: 50vh !important; overflow: scroll; border: 1px solid black;'></div></div></fieldset></div>";
b7+= "<option value='24' style='text-align: left;'>�zinli IP Listesi</option>";
An7+= "<div id='adminizinislem' style='width: 100%; height: 100%; display: block;' class='OrtaFont Secilebilir'><fieldset class='adminDisX adminDis'><legend>�zin Listesi :</legend><div class='FGenY'><textarea id='izinliste' style='height: auto !important; padding: 5px !important; text-align: left;' class='FGenY OrtaFont' cols='40' rows='12'></textarea></div><div class='FGenY'><div id='listeyikaydet' style='float: right;' class='FGenY50 butonMavi butonText'>Listeyi Kaydet</div></div></fieldset></div>";
}
b7+= "</select>";
b7+= "<div id='AdminYardimButon' name='AdminYardimButon' style='float: right;' class='butonAdminOrtak IconYaziH butonYesil butonText OrtaFont'><table><tr><td>Yard�m</td></tr></table></div><div id='AdminSecimLabel' class='OrtaFont' style='display: inline-block; font-weight: bold; color: red; float: left;'>&nbsp;&lt;- L�tfen i�lem Se�iniz</div>";
maindiv.find("#AdminUstKisim").html(b7);
maindiv.find("#AdminAltKisim").html(An7);
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#textnickrenkx1").empty();
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#textyazirenkx1").empty();
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#textnickrenkx1").append("<option value='0' class=''>Nick Rengi Yok</option>");
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#textyazirenkx1").append("<option value='0' class=''>Yaz� Rengi Yok</option>");
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#textnickrenkx1").empty();
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#textyazirenkx1").empty();
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#textnickrenkx1").append("<option value='0' class=''>Nick Rengi Yok</option>");
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#textyazirenkx1").append("<option value='0' class=''>Yaz� Rengi Yok</option>");
maindiv.find("#AdminAltKisim").find("#formpremekle").find("#textnickrenkx2").append("<option value='0' class=''>Nick Rengi Yok</option>");
maindiv.find("#AdminAltKisim").find("#formpremekle").find("#textyazirenkx2").append("<option value='0' class=''>Yaz� Rengi Yok</option>");
maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#textnickrenk").append("<option value='0' class=''>Nick Rengi Yok</option>");
maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#textyazirenk").append("<option value='0' class=''>Yaz� Rengi Yok</option>");
for(ia=1;ia<200;ia++)
{
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#textnickrenkx1").append("<option value='"+ia+"' class='NickRenk"+(ia+500)+"'>Nick Rengi "+ia+"</option>");
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#textyazirenkx1").append("<option value='"+ia+"' class='YaziRenk"+(ia+500)+"'>Yaz� Rengi "+ia+"</option>");
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#textnickrenkx1").append("<option value='"+ia+"' class='NickRenk"+(ia+100)+"'>Nick Rengi "+ia+"</option>");
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#textyazirenkx1").append("<option value='"+ia+"' class='YaziRenk"+(ia+100)+"'>Yaz� Rengi "+ia+"</option>");
maindiv.find("#AdminAltKisim").find("#formpremekle").find("#textnickrenkx2").append("<option value='"+ia+"' class='NickRenk"+(ia+100)+"'>Nick Rengi "+ia+"</option>");
maindiv.find("#AdminAltKisim").find("#formpremekle").find("#textyazirenkx2").append("<option value='"+ia+"' class='YaziRenk"+(ia+100)+"'>Yaz� Rengi "+ia+"</option>");
if(ia<101)
{
maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#textnickrenk").append("<option value='"+ia+"' class='NickRenk"+(ia)+"'>Nick Rengi "+ia+"</option>");
maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#textyazirenk").append("<option value='"+ia+"' class='YaziRenk"+(ia)+"'>Yaz� Rengi "+ia+"</option>");
}
}
maindiv.find("#AdminAltKisim").find("#iconsecim").html('<option value="0" style="text-align: left;">Resim YOK</option>');
for(i=0;i<window.AyarMasaNumaraResimListe.length;i++)
{
try{	
maindiv.find("#AdminAltKisim").find("#iconsecim").append("<option value='"+(i+1)+"' >"+window.AyarMasaNumaraResimListe[i][0]+"</option>");	
}
catch(e){}
}
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#seviye").empty();
for(ia=1;ia<mydata.adminduzeyleri.length;ia++)
{
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#seviye").append("<option value='"+mydata.adminduzeyleri[ia].duzey+"'>"+mydata.adminduzeyleri[ia].str+"</option>");	
}
for(ia=0;ia<mydata.premduzeyleri.length;ia++)
{
maindiv.find("#AdminAltKisim").find("#formpremekle").find("#premseviye").append("<option value='"+mydata.premduzeyleri[ia].duzey+"'>"+mydata.premduzeyleri[ia].str+"</option>");	
}
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#textnickrenkx1").on("change",function()
{
if(maindiv.find("#AdminAltKisim").find("#formadminekle").find("#textnickrenkx1").val()!="0" || maindiv.find("#AdminAltKisim").find("#formadminekle").find("#textyazirenkx1").val()!="0")
{
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#renkonizleme").css("visibility","visible");
}
else
{
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#renkonizleme").css("visibility","hidden");	
}	
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#renkonizlemenick").attr("class",$(this).find("option:selected").attr("class"));
});
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#textyazirenkx1").on("change",function()
{
if(maindiv.find("#AdminAltKisim").find("#formadminekle").find("#textnickrenkx1").val()!="0" || maindiv.find("#AdminAltKisim").find("#formadminekle").find("#textyazirenkx1").val()!="0")
{
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#renkonizleme").css("visibility","visible");
}
else
{
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#renkonizleme").css("visibility","hidden");	
}	
maindiv.find("#AdminAltKisim").find("#formadminekle").find("#renkonizlemeyazi").attr("class",$(this).find("option:selected").attr("class"));
});
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#textnickrenkx1").on("change",function()
{
if(maindiv.find("#AdminAltKisim").find("#formdjekle").find("#textnickrenkx1").val()!="0" || maindiv.find("#AdminAltKisim").find("#formdjekle").find("#textyazirenkx1").val()!="0")
{
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#renkonizleme").css("visibility","visible");
}
else
{
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#renkonizleme").css("visibility","hidden");	
}	
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#renkonizlemenick").attr("class",$(this).find("option:selected").attr("class"));
});
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#textyazirenkx1").on("change",function()
{
if(maindiv.find("#AdminAltKisim").find("#formdjekle").find("#textnickrenkx1").val()!="0" || maindiv.find("#AdminAltKisim").find("#formdjekle").find("#textyazirenkx1").val()!="0")
{
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#renkonizleme").css("visibility","visible");
}
else
{
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#renkonizleme").css("visibility","hidden");	
}	
maindiv.find("#AdminAltKisim").find("#formdjekle").find("#renkonizlemeyazi").attr("class",$(this).find("option:selected").attr("class"));
});
maindiv.find("#AdminAltKisim").find("#formpremekle").find("#textnickrenkx2").on("change",function()
{
if(maindiv.find("#AdminAltKisim").find("#formpremekle").find("#textnickrenkx2").val()!="0" || maindiv.find("#AdminAltKisim").find("#formpremekle").find("#textyazirenkx2").val()!="0")
{
maindiv.find("#AdminAltKisim").find("#formpremekle").find("#renkonizleme").css("visibility","visible");
}
else
{
maindiv.find("#AdminAltKisim").find("#formpremekle").find("#renkonizleme").css("visibility","hidden");	
}	
maindiv.find("#AdminAltKisim").find("#formpremekle").find("#renkonizlemenick").attr("class",$(this).find("option:selected").attr("class"));
});
maindiv.find("#AdminAltKisim").find("#formpremekle").find("#textyazirenkx2").on("change",function()
{
if(maindiv.find("#AdminAltKisim").find("#formpremekle").find("#textnickrenkx2").val()!="0" || maindiv.find("#AdminAltKisim").find("#formpremekle").find("#textyazirenkx2").val()!="0")
{
maindiv.find("#AdminAltKisim").find("#formpremekle").find("#renkonizleme").css("visibility","visible");
}
else
{
maindiv.find("#AdminAltKisim").find("#formpremekle").find("#renkonizleme").css("visibility","hidden");	
}	
maindiv.find("#AdminAltKisim").find("#formpremekle").find("#renkonizlemeyazi").attr("class",$(this).find("option:selected").attr("class"));
});
maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#textnickrenk").on("change",function()
{
if(maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#textnickrenk").val()!="0" || maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#textyazirenk").val()!="0")
{
maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#renkonizleme").css("visibility","visible");
}
else
{
maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#renkonizleme").css("visibility","hidden");	
}	
maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#renkonizlemenick").attr("class",$(this).find("option:selected").attr("class"));
});
maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#textyazirenk").on("change",function()
{
if(maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#textnickrenk").val()!="0" || maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#textyazirenk").val()!="0")
{
maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#renkonizleme").css("visibility","visible");
}
else
{
maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#renkonizleme").css("visibility","hidden");	
}	
maindiv.find("#AdminAltKisim").find("#formnickrenkleriekle").find("#renkonizlemeyazi").attr("class",$(this).find("option:selected").attr("class"));
});
if((a & 16) ===0)
{
maindiv.find("#nickpuandegisbuton").remove();
maindiv.find("#nickdegisbuton").removeClass("FGenY50");
maindiv.find("#nickdegisbuton").addClass("FGenY");
}
maindiv.find("#AdminMenuSecim").on("change",function()
{
maindiv.find("#AdminAltKisim > div").hide();
aid = $(this).val();

if(aid==201)
{

abaslik = "Admin Yard�m� - Admin ��lemleri";
asrc = "yardim/admin.admin.html";
bdiv = maindiv.find("#admincarkislem");	
bdiv.show();
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"CARKAYAR"},{"prm":"BILGIAL"}]};
ws.send(jsy(sonkomut));	
bdiv.find("#kaydetbuton").off("click");
bdiv.find("#kaydetbuton").on("click",function(){
var drm = bdiv.find("#carksysa0").val();
var d1 = bdiv.find("#carksysp0").val().trim();
var d2 = bdiv.find("#carksysp1").val().trim();
var d3 = bdiv.find("#carksysp2").val().trim();
var d4 = bdiv.find("#carksysp3").val().trim();
var d5 = bdiv.find("#carksysp4").val().trim();
var d6 = bdiv.find("#carksysp5").val().trim();
if(d1 == "" || d2 == "" || d3 == "" || d4 == "" || d5 == "" || d6 == "")
{
dialoguyari("B�t�n de�erler say� olmal�d�r.","Uyari",null);	
return;	
}
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"CARKAYAR"},{"prm":"DUZENLE"}]};
ghm.veri.push({"prm":drm});
ghm.veri.push({"prm":d1});
ghm.veri.push({"prm":d2});
ghm.veri.push({"prm":d3});
ghm.veri.push({"prm":d4});
ghm.veri.push({"prm":d5});
ghm.veri.push({"prm":d6});
ws.send(jsy(ghm));
});
}
if(aid==202)
{

abaslik = "D�ello Yard�m� - D�ello Ayarlar�";
asrc = "src","yardim/admin.duello.html";
bdiv = maindiv.find("#duelloayar");	
bdiv.show();
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"DUELLOAYAR"},{"prm":"BILGIAL"}]};
ws.send(jsy(sonkomut));	
bdiv.find("#kaydetbuton").off("click");
bdiv.find("#kaydetbuton").on("click",function(){
var drm = bdiv.find("#duellosistemi").val();
var d1 = bdiv.find("#mindpuan").val().trim();
var d2 = bdiv.find("#ikikatgold").val();
var d3 = bdiv.find("#ikikatyonetici").val();
var d4 = bdiv.find("#giristeuyar").val();
var d5 = bdiv.find("#obsescal").val();
var d6 = bdiv.find("#otorand").val();
var d7 = bdiv.find("#otorandbot").val();
if(d1 == "")
{
dialoguyari("Minimum puan say� olmal�d�r.","Uyari",null);	
return;	
}
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"DUELLOAYAR"},{"prm":"DUZENLE"}]};
ghm.veri.push({"prm":drm});
ghm.veri.push({"prm":d1});
ghm.veri.push({"prm":d2});
ghm.veri.push({"prm":d3});
ghm.veri.push({"prm":d4});
ghm.veri.push({"prm":d5});
ghm.veri.push({"prm":d6});
ghm.veri.push({"prm":d7});
ws.send(jsy(ghm));
});
}
if(aid==203)
{

abaslik = "Resim Yard�m� - Resim Ayarlar�";
asrc="yardim/admin.resim.html";
bdiv = maindiv.find("#resimayar");	
bdiv.show();
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"RESIMAYAR"},{"prm":"BILGIAL"}]};
ws.send(jsy(sonkomut));	
bdiv.find("#kaydetbuton").off("click");
bdiv.find("#kaydetbuton").on("click",function(){
blg = bdiv.find("input,select");
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"RESIMAYAR"},{"prm":"DUZENLE"}]};
for(it = 0; it<blg.length; it++)
{
snkomut.veri.push({"prm":$(blg[it]).val()});
}
ws.send(jsy(snkomut));
});
}

if(aid==25 && modulAcik('TRN')) {
    abaslik='Otomatik Turnuva Ayarlar�';
    asrc='yardim/admin.etkinlik.html';
    bdiv=maindiv.find('#turnuvaayar'); bdiv.show();
    const liste=bdiv.find('#tr_liste');
    // Only show games enabled by the server's lobby otip configuration.
    const turnuvaOyunlari=['OKY','BTK','101','PST','TAV'].filter(lobiOyunIzinli);

    const oyunSecim=bdiv.find('#tr_oyun');
    const oncekiOyun=oyunSecim.val()||liste.find('option:selected').data('turnuva')?.oyuntipi;
    const oyunAdlari={OKY:'Okey',BTK:'Batak','101':'101 Okey',PST:'Pi\u015fti',TAV:'Tavla'};
    oyunSecim.empty();
    turnuvaOyunlari.forEach(tip=>oyunSecim.append($('<option>').val(tip).text(oyunAdlari[tip])));
    // Do not silently change an existing program whose game has been disabled.
    oyunSecim.val(turnuvaOyunlari.includes(oncekiOyun)?oncekiOyun:(liste.val()?null:turnuvaOyunlari[0]||null));
    oyunSecim.prop('disabled',turnuvaOyunlari.length===0);

    function turnuvaKomut(islem,p=[]){
        const komut={proto:skomuter,veri:[{prm:'YETKI'},{prm:'TURNUVAAYAR'},{prm:islem}]};
        p.forEach(v=>komut.veri.push({prm:String(v==null?'':v)}));
        ws.send(jsy(komut));
    }
    const formu=()=>[
        bdiv.find('#tr_ad').val().trim(),bdiv.find('#tr_tarih').val(),bdiv.find('#tr_saat').val(),
        bdiv.find('#tr_katilimci').val(),bdiv.find('#tr_el').val(),bdiv.find('#tr_renkli').val(),
        bdiv.find('#tr_gostergeli').val(),bdiv.find('#tr_esli').val(),
        [0,1,2,3,4,5,6].reduce((a,i)=>a+(bdiv.find('#tr_gun'+i).prop('checked')?(1<<i):0),0),
        bdiv.find('#tr_oyun').val(),bdiv.find('#tr_aktif').prop('checked')?1:0,
        bdiv.find('#tr_hiz').val(),bdiv.find('#tr_batak_tipi').val(),bdiv.find('#tr_sohbet').val()
    ];
    const batakTipGoster=()=>{
        const secim=bdiv.find('#tr_oyun').val();
        bdiv.find('#tr_el').closest('label').contents().filter(function(){return this.nodeType===3;}).first().each(function(){this.nodeValue=secim==='TAV'?'El say\u0131s\u0131 (bo\u015fsa 3)':'El say\u0131s\u0131 (bo\u015fsa 10)';});
        bdiv.find('#tr_el').attr('max',secim==='PST'||secim==='TAV'?'99':'9999');
        bdiv.find('#tr_katilimci').attr('min',secim==='PST'||secim==='TAV'?'2':'4');
        bdiv.find('#tr_batak_tipi_satir').toggle(secim==='BTK');
		const renk=bdiv.find('#tr_renkli'), is101=secim==='101';
        renk.closest('.trn-two').toggle(secim!=='BTK'&&secim!=='PST'&&secim!=='TAV');
        bdiv.find('#tr_esli').closest('label').toggle(secim!=='PST'&&secim!=='TAV');
        if(secim==='PST'||secim==='TAV'){bdiv.find('#tr_esli,#tr_renkli,#tr_gostergeli').val('0');}
        renk.closest('label').contents().filter(function(){return this.nodeType===3;}).first().each(function(){this.nodeValue=is101?'101 Kural\u0131':'Renk';});
        renk.find('option[value=0]').text(is101?'Katlamas\u0131z':'Renksiz');
        renk.find('option[value=1]').text(is101?'Katlamal\u0131':'Renkli');
        bdiv.find('#tr_gostergeli').closest('label').toggle(!is101&&secim!=='PST'&&secim!=='TAV');
    };
    bdiv.find('#tr_oyun').off('change.turnuvaBatak').on('change.turnuvaBatak',batakTipGoster);
    const doldur=t=>{
        bdiv.find('#tr_ad').val(t?.ad||'');
        bdiv.find('#tr_tarih').val(t?.baslangic?String(t.baslangic).substring(0,10):new Date().toLocaleDateString('sv-SE'));
        bdiv.find('#tr_saat').val(t?.baslangic_saati?String(t.baslangic_saati).substring(0,5):'20:00');
        bdiv.find('#tr_katilimci').val(t?.max_katilimci||64);
        bdiv.find('#tr_el').val(Number(t?.masa_el)>0?t.masa_el:((t?.oyuntipi||turnuvaOyunlari[0])==='TAV'?3:10));
        bdiv.find('#tr_hiz').val(String(t?.masa_hiz??0));
        bdiv.find('#tr_batak_tipi').val(String(t?.batak_tipi??0));
        bdiv.find('#tr_sohbet').val(String(t?.sohbet??1));
        bdiv.find('#tr_esli').val(String(t?.esli??0));
        bdiv.find('#tr_renkli').val(String(t?.renkli??2));
        bdiv.find('#tr_gostergeli').val(String(t?.gostergeli??2));
        oyunSecim.val(t?(turnuvaOyunlari.includes(t.oyuntipi)?t.oyuntipi:null):(turnuvaOyunlari[0]||null));
        batakTipGoster();
        bdiv.find('#tr_aktif').prop('checked',Number(t?.aktif??1)===1);
        for(let i=0;i<7;i++)bdiv.find('#tr_gun'+i).prop('checked',!!((Number(t?.gunler)||0)&(1<<i)));
    };
    function izleYenile(){
        turnuvaIzleSecili=Number(liste.val())||0;
        if(turnuvaIzleSecili)turnuvaKomut('IZLE',[turnuvaIzleSecili]);
        else{bdiv.find('#tr_izle_ozet').text('�zlemek i�in program se�in.');
             bdiv.find('#tr_izle_eslesme,#tr_izle_olay').empty();}
    }
    bdiv.find('#tr_izle_yenile').off('click').on('click',izleYenile);
    bdiv.find('#tr_yenile').off('click').on('click',()=>{turnuvaKomut('BILGIAL');izleYenile();});
    bdiv.find('#tr_yeni').off('click').on('click',()=>{liste.val('');doldur(null);});
    liste.off('change').on('change',function(){const t=$(this).find('option:selected').data('turnuva');if(t)doldur(t);izleYenile();});
    function kaydet(tip){
        if(!turnuvaOyunlari.includes(oyunSecim.val())){dialoguyari('Bu salonda a\u00e7\u0131k bir oyun t\u00fcr\u00fc se\u00e7in.','Uyar\u0131',null);return;}
        const p=formu();
        if(!p[0]||!p[1]||!p[2]){dialoguyari('Turnuva ad�, tarih ve saat zorunlu.','Uyar�',null);return;}
        if(tip==='DUZENLE'){
            if(!liste.val()){dialoguyari('�nce turnuva se�in.','Uyar�',null);return;}
            p.unshift(liste.val());
        }
        turnuvaKomut(tip,p);
    }
    bdiv.find('#tr_ekle').off('click').on('click',()=>kaydet('EKLE'));
    bdiv.find('#tr_guncelle').off('click').on('click',()=>kaydet('DUZENLE'));
    bdiv.find('#tr_sil').off('click').on('click',function(){
        const id=liste.val();if(!id)return dialoguyari('�nce turnuva se�in.','Uyar�',null);
        dialogonay('Bu turnuva program�n� silmek istiyor musunuz?','Turnuva Sil',()=>turnuvaKomut('SIL',[id]));
    });
    if(!liste.find('option').length)doldur(null);
    batakTipGoster();
    turnuvaKomut('BILGIAL');
    izleYenile();
}

if(aid==204 && modulAcik('ETK'))
{

abaslik="Etkinlik Yard�m� - Etkinlik Ayarlar�";
asrc = "yardim/admin.etkinlik.html";
bdiv = maindiv.find("#etkinlikayar");
// V113: Only games enabled in the current lobby may be selected for events.
function etkinlikOyunIzinli113(value){
    if(value==null)return false;
    var oyunlar={'1':'OKY','2':'BTK','3':'101','4':'PST','5':'TAV'};
    var aktif=Object.keys(oyunlar).filter(function(k){return lobiOyunIzinli(oyunlar[k]);});
    return String(value)==='0'?aktif.length>0:aktif.indexOf(String(value))!==-1;
}
function etkinlikOyunSecimi113(secim){
    var select=bdiv.find('#etkoyunturu');
    var adlar=['T\u00fcm\u00fc','Okey','Batak','101 Okey','Pi\u015fti','Tavla'];
    var secenekler=adlar.map(function(ad,i){return String(i);}).filter(etkinlikOyunIzinli113);
    select.empty();
    secenekler.forEach(function(k){select.append($('<option>').val(k).text(adlar[Number(k)]));});
    select.prop('disabled',secenekler.length===0);
    select.val(etkinlikOyunIzinli113(secim)?String(secim):null);
}
etkinlikOyunSecimi113('0');
	
timepicker(bdiv.find("#formetkinlikekle").find("#saaetkinlik"));
bdiv.show();
bdiv.find("#formetkinlikekle").hide();
bdiv.find("#sayinesne").html("Liste Adeti : <b>0</b>");	
bdiv.find("#sayinesne b").html("0");
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ETKINLIKISLEM"},{"prm":"LISTEAL"}]};
bdiv.find("#etk2kacsaatlik").empty();
bdiv.find("#etk2kackatipuan").empty();
// V90: event form follows the selected game's applicable rules.
function etkinlikForm90(reset){
 var game=Number(bdiv.find('#etkoyunturu').val()),el=bdiv.find('#etkmasael'),prev=reset?'0':String(el.val()||'0');
 var es=bdiv.find('#etkmasaesli'),renk=bdiv.find('#etkmasarenkli'),gost=bdiv.find('#etkmasagosterge');
 [[es,game===4||game===5],[renk,[2,4,5].includes(game)],[gost,[2,3,4,5].includes(game)]].forEach(function(x){x[0].closest('label').toggle(!x[1]);if(x[1])x[0].val('0');});
 renk.closest('label').contents().filter(function(){return this.nodeType===3;}).first().each(function(){this.nodeValue=game===3?'101 Kural\u0131: ':'Renkli: ';});
 renk.find('option[value=1]').text(game===3?'Katlamal\u0131':'Renkli');renk.find('option[value=2]').text(game===3?'Katlamas\u0131z':'Renksiz');
 el.closest('label').contents().filter(function(){return this.nodeType===3;}).first().each(function(){this.nodeValue='Masa El: ';});
 var nums=new Set([0]);(mydata.masapuanlari||[]).forEach(function(x){var n=Number(x.puan);if(Number.isInteger(n)&&n>0&&n<=9999&&(game<3||n<=99))nums.add(n);});
 if(game===0||game>=3)for(var n=1;n<=99;n++)nums.add(n);
 if(Number.isInteger(Number(prev))&&Number(prev)>=0&&(game<3?Number(prev)<=9999:Number(prev)<=99))nums.add(Number(prev));
 el.empty();Array.from(nums).sort(function(a,b){return a-b;}).forEach(function(n){el.append($('<option>').val(String(n)).text(n===0?'T\u00fcm\u00fc':String(n)));});el.val(nums.has(Number(prev))?prev:'0');
}
bdiv.find('#etkoyunturu').off('change.etkinlik90').on('change.etkinlik90',function(){etkinlikForm90(true);});etkinlikForm90(true);
for(i=1;i<51;i++)
{
if(i>1)bdiv.find("#etk2kackatipuan").append('<option value="' + i +'">' + i +'</option>');	
if(i<7)bdiv.find("#etk2kacsaatlik").append('<option value="' + i +'">' + i +'</option>');		
}
bdiv.find("#listeyialbuton").off("click");
bdiv.find("#listeyialbuton").on("click",function(){

bdiv.find("#formetkinlikekle").hide();
bdiv.find("#kesinnick2").prop("checked",false);
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ETKINLIKISLEM"},{"prm":"LISTEAL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#etkinliklistesix").off("change");
bdiv.find("#etkinliklistesix").on("change",function(){

	blist = adminx[$(this).val()];

	bdiv.find("#ekleyenDiv").removeClass("Gizli");
	bdiv.find("#formetkinlikekle").show();
	bdiv.find("#duzenlemodu").html("1");
    etkinlikOyunSecimi113(blist.oyuntipi);
	bdiv.find("#etkinlikekleyen").val(blist.ekleyen);
	bdiv.find("#saaetkinlik").val(blist.ezaman);
	bdiv.find("#etk2kacsaatlik").val(blist.kacsaat);
	bdiv.find("#etkpuanTuru").val(blist.puanturu);
	bdiv.find("#etkpuanDegeri").val(blist.puandegeri);
	bdiv.find("#etkmasaesli").val(blist.masaesli);
	bdiv.find("#etkmasarenkli").val(blist.masarenkli);
	bdiv.find("#etkmasagosterge").val(blist.masagosterge);
	etkinlikForm90(true);
if(blist.masael!=null&&!bdiv.find("#etkmasael option").filter(function(){return this.value===String(blist.masael);}).length)bdiv.find("#etkmasael").append($("<option>").val(String(blist.masael)).text(String(blist.masael)));
bdiv.find("#etkmasael").val(String(blist.masael||0));

	for(eo=0;eo<7;eo++)
	{
		if(blist["g"+eo]==1)
		{
			bdiv.find("#etkgun"+eo).prop("checked",true);
		}
		else
		{
			bdiv.find("#etkgun"+eo).prop("checked",false);
		}
	}
});
bdiv.find("#etkinlikeklekaydetbuton").off("click");
bdiv.find("#etkinlikeklekaydetbuton").on("click",function(){
if(bdiv.find("#duzenlemodu").html()=="1")
{	
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ETKINLIKISLEM"},{"prm":"DUZENLE"}]};
}
else
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ETKINLIKISLEM"},{"prm":"EKLE"}]};
}
if("undefined" === typeof blist || null === blist)
{
snkomut.veri.push({"prm":"0"});
}
else
{
snkomut.veri.push({"prm":blist.id});	
}
var oyuntipi = bdiv.find("#etkoyunturu").val();
if(!etkinlikOyunIzinli113(oyuntipi)){dialoguyari("L\u00fctfen bu salonda a\u00e7\u0131k olan bir oyun se\u00e7in.","Uyari",null);return;}
snkomut.veri.push({"prm":oyuntipi});
var saat = bdiv.find("#saaetkinlik").val();
if(saat=="" || saat.indexOf(":")<0)
{
dialoguyari("Ge�erli bir saat girin","Uyari",null);	
return;		
}
snkomut.veri.push({"prm":saat});
var kacsaat = bdiv.find("#etk2kacsaatlik").val();
snkomut.veri.push({"prm":kacsaat});	
var puanturu = bdiv.find("#etkpuanTuru").val();
snkomut.veri.push({"prm":puanturu});

var puandegeri = bdiv.find("#etkpuanDegeri").val();

if(puandegeri=="" || isNaN(puandegeri))
{
	dialoguyari("Ge�erli bir puan de�eri girin","Uyari",null);
	return;
}

snkomut.veri.push({"prm":puandegeri});
for(eo=0;eo<7;eo++)
{
	if(bdiv.find("#etkgun"+eo).prop("checked")==true)
	{
		snkomut.veri.push({"prm":"1"});
	}
	else
	{
		snkomut.veri.push({"prm":"0"});
	}
}

snkomut.veri.push({
	"prm":bdiv.find("#etkmasaesli").val()
});

snkomut.veri.push({
	"prm":bdiv.find("#etkmasarenkli").val()
});

snkomut.veri.push({
	"prm":bdiv.find("#etkmasagosterge").val()
});

snkomut.veri.push({
	"prm":bdiv.find("#etkmasael").val()
});

ws.send(jsy(snkomut));

});
bdiv.find("#yenieklebuton").off("click");
bdiv.find("#yenieklebuton").on("click",function(){
bdiv.find("#ekleyenDiv").addClass("Gizli");		
bdiv.find("#formetkinlikekle").show();
bdiv.find("#etkinliklistesix").prop("selectedIndex", -1);
blist=null;
bdiv.find("#duzenlemodu").html("0");
bdiv.find("#etkinlikekleyen").val("");
bdiv.find("#saaetkinlik").val("00:00");
bdiv.find("#etk2kacsaatlik").val("1");

/* PUAN */
bdiv.find("#etkpuanTuru").val("kat");
bdiv.find("#etkpuanDegeri").val("2");

/* G�NLER */
for(eo=0;eo<7;eo++)
{
	bdiv.find("#etkgun"+eo).prop("checked",false);
}

/* MASA AYARLARI */
bdiv.find("#etkmasaesli").val("0");
bdiv.find("#etkmasarenkli").val("0");
bdiv.find("#etkmasagosterge").val("0");
etkinlikOyunSecimi113("0");etkinlikForm90(true);
});
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function(){
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Silinecek Etkinlik Se�in","Uyari",null);	
return;	
}
dialogonay("Se�ili Etkinlik silinecek Emin misiniz?","Onay",function(){
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ETKINLIKISLEM"},{"prm":"SIL"},{"prm":blist.id}]};	
ws.send(jsy(snkomut));	
});
});


}

if(aid==0)
{

abaslik = "Yandan Men� Se�in";
asrc= '';	
maindiv.find("#anamenu").show();	
}
if(aid==2)
{
adminx = [];
abaslik = "Admin Yard�m� - Admin ��lemleri";
asrc = "yardim/admin.admin.html";
bdiv = maindiv.find("#adminislem");
var adminSesRoot = ((strInt(mydata.lobidata.yetkib) & 33554432) !== 0);
// Diger yoneticiler ses izinlerini gorebilir ama degistiremez.
bdiv.find('#adminSesYetkileri input[type=checkbox]').prop('disabled', !adminSesRoot);
bdiv.find("#adminlistesix").empty();
bdiv.show();
bdiv.find("#formadminekle").hide();	
bdiv.find("#sayinesne b").html("0");
bdiv.find("#formadminekle").find("#suresiz").off("change");
bdiv.find("#formadminekle").find("#suresiz").on("change",function(){
if($(this).prop("checked"))
{
bdiv.find("#formadminekle").find("#tarihadmin").val("");
bdiv.find("#formadminekle").find("#tarihadmin").attr("disabled","disabled");
}
else
{
var dty = (new Date().getTime()/1E3);	
bdiv.find("#formadminekle").find("#tarihadmin").val(btarihcevir(dty));	
bdiv.find("#formadminekle").find("#tarihadmin").removeAttr("disabled");	
}
});
bdiv.find("#formadminekle").find("#gunhesapla").off("click");
bdiv.find("#formadminekle").find("#gunhesapla").on("click",function(){
dialoginput("G�n Hesaplamas�","G�n�m�zden ka� g�n ilerisi :",function(V){
if(isNaN(V) || V<1 || V>365)
{
bdiv.find("#formadminekle").find("#gunhesapla").trigger("click");
dialoguyari("Hesap edilecek g�n say�s�, 1 ila 365 g�n aras�nda olmal�d�r.","Uyari",null);
return;
}
var sty = new Date(); 
date = new Date();
sty.setDate(date.getDate()+strInt(V));
var dty = (sty.getTime()/1E3);
bdiv.find("#formadminekle").find("#tarihadmin").val(btarihcevir(dty));	
bdiv.find("#formadminekle").find("#tarihadmin").removeAttr("disabled");
bdiv.find("#formadminekle").find("#suresiz").prop("checked",false);	
$("#modalInput").find("#DlgButonKapat").trigger("click");
});	
});
dpicker(bdiv.find("#formadminekle").find("#tarihadmin"));
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ADMINISLEM"},{"prm":"LISTEAL"}]};
bdiv.find("#arainpnickx2").val("");
bdiv.find("#kesinnick2").prop("checked",false);
bdiv.find("#listeyialbuton").off("click");
bdiv.find("#listeyialbuton").on("click",function(){
bdiv.find("#arainpnickx2").val("");
bdiv.find("#kesinnick2").prop("checked",false);
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ADMINISLEM"},{"prm":"LISTEAL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#suresizlerbuton").off("click");
bdiv.find("#suresizlerbuton").on("click",function(){
bdiv.find("#arainpnickx2").val("");
bdiv.find("#kesinnick2").prop("checked",false);
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ADMINISLEM"},{"prm":"LISTEALSRS"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#surelilerbuton").off("click");
bdiv.find("#surelilerbuton").on("click",function(){
bdiv.find("#arainpnickx2").val("");
bdiv.find("#kesinnick2").prop("checked",false);
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ADMINISLEM"},{"prm":"LISTEALSRL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#yaklasanlarbuton").off("click");
bdiv.find("#yaklasanlarbuton").on("click",function(){
bdiv.find("#arainpnickx2").val("");
bdiv.find("#kesinnick2").prop("checked",false);
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ADMINISLEM"},{"prm":"LISTEALYK"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#gecenlerbuton").off("click");
bdiv.find("#gecenlerbuton").on("click",function(){
bdiv.find("#arainpnickx2").val("");
bdiv.find("#kesinnick2").prop("checked",false);
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ADMINISLEM"},{"prm":"LISTEALGC"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#getirbuton").off("click");
bdiv.find("#getirbuton").on("click",function(){
nick = bdiv.find("#arainpnickx2").val();
kesin = "0";
if(bdiv.find("#kesinnick2").prop("checked")==true)kesin = "1";
if(nick.trim()=="")
{
dialoguyari("Aranacak bir nick kutusunu doldurun","Uyari",null);
return;	
}	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ADMINISLEM"},{"prm":"NICKARA"},{"prm":nick},{"prm":kesin}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#adminlistesix").off("change");
bdiv.find("#adminlistesix").on("change",function()
{
bdiv.find("#formadminekle").show();
blist = adminx[$(this).val()];
if(blist.nickrengi=="")blist.nickrengi="0";
if(blist.yazirengi=="")blist.yazirengi="0";
bdiv.find("#formadminekle").find("#duzenlemodu").html("1");
bdiv.find("#formadminekle").find("#ekleyen").val(blist.ekleyen);
bdiv.find("#formadminekle").find("#adminnick").val(blist.nick);
bdiv.find("#formadminekle").find("#adminnick").attr("disabled","disabled");
bdiv.find("#formadminekle").find("#bilginotu").val(blist.bilginotu);
bdiv.find("#formadminekle").find("#ekletarih").val(ntarihcevir(blist.trh));	
bdiv.find("#formadminekle").find("#seviye").val(blist.yetkis);
["ozelses","lobises","masases"].forEach(function(k) {
    bdiv.find('#admin_'+k).prop('checked', Number(blist[k]) === 1).prop('disabled', !adminSesRoot);
});
bdiv.find("#formadminekle").find("#textnickrenkx1").val(blist.nickrengi);
bdiv.find("#formadminekle").find("#textyazirenkx1").val(blist.yazirengi);
bdiv.find("#ekleTarihDiv").removeClass("Gizli");
bdiv.find("#ekleyenDiv").removeClass("Gizli");		
if(blist.nickrengi!="0" || blist.yazirengi!="0")
{
bdiv.find("#renkonizleme").css("visibility","visible");
}
else
{
bdiv.find("#renkonizleme").css("visibility","hidden");	
}
bdiv.find("#renkonizlemenick").attr("class",bdiv.find("#textnickrenkx1").find("option:selected").attr("class"));
bdiv.find("#renkonizlemeyazi").attr("class",bdiv.find("#textyazirenkx1").find("option:selected").attr("class"));
if(blist.bitis == 0)
{
bdiv.find("#formadminekle").find("#tarihadmin").val("");
bdiv.find("#formadminekle").find("#tarihadmin").attr("disabled","disabled");
bdiv.find("#formadminekle").find("#suresiz").prop("checked",true);
}
else
{
bdiv.find("#formadminekle").find("#tarihadmin").val(btarihcevir(blist.bitis));
bdiv.find("#formadminekle").find("#tarihadmin").removeAttr("disabled");
bdiv.find("#formadminekle").find("#suresiz").prop("checked",false);
}
for (aa=0;aa<yetkiler.length;aa++)
{
if((strInt(blist.yetkib) & yetkiler[aa][0])!==0)
{
bdiv.find("#formadminekle").find("#"+yetkiler[aa][1]).prop("checked",true);	
}
else
{
bdiv.find("#formadminekle").find("#"+yetkiler[aa][1]).prop("checked",false);		
}	
}	
for (aa=0;aa<yetkilerb.length;aa++)
{
if((strInt(blist.yetkib2) & yetkilerb[aa][0])!==0)
{
bdiv.find("#formadminekle").find("#"+yetkilerb[aa][1]).prop("checked",true);	
}
else
{
bdiv.find("#formadminekle").find("#"+yetkilerb[aa][1]).prop("checked",false);		
}	
}
});
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Silinecek Nick Se�in","Uyari",null);	
return;	
}
dialogonay(blist.nick+" kullan�c�n�n adminli�i silinecek Emin misiniz?","Onay",function(){
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ADMINISLEM"},{"prm":"SIL"}]};
ghm.veri.push({"prm":blist.nick});
ws.send(jsy(ghm));	
});
});
bdiv.find("#yenieklebuton").off("click");
bdiv.find("#yenieklebuton").on("click",function()
{
bdiv.find("#formadminekle").show();
bdiv.find("#adminlistesix").prop("selectedIndex", -1);
bdiv.find("#formadminekle").find("#duzenlemodu").html("0");
bdiv.find("#formadminekle").find("#ekleyen").val(mydata.kull);
bdiv.find("#formadminekle").find("#adminnick").val("");
bdiv.find("#formadminekle").find("#adminnick").removeAttr("disabled");
bdiv.find("#formadminekle").find("#bilginotu").val("");
bdiv.find("#formadminekle").find("#ekletarih").val(ntarihcevir((new Date().getTime()/1E3)));	
bdiv.find("#formadminekle").find("#seviye").val("2");
["ozelses","lobises","masases"].forEach(function(k) {
    bdiv.find('#admin_'+k).prop('checked', false).prop('disabled', !adminSesRoot);
});
bdiv.find("#formadminekle").find("#textnickrenkx1").val("0");
bdiv.find("#formadminekle").find("#textyazirenkx1").val("0");
bdiv.find("#formadminekle").find("#tarihadmin").val("");
bdiv.find("#formadminekle").find("#tarihadmin").attr("disabled","disabled");
bdiv.find("#formadminekle").find("#suresiz").prop("checked",true);
bdiv.find("#renkonizleme").css("visibility","hidden");
bdiv.find("#ekleTarihDiv").addClass("Gizli");	
bdiv.find("#ekleyenDiv").addClass("Gizli");		
yetkib =0;
yetkib2=0;
for (aa=0;aa<yetkiler.length;aa++)
{
if((strInt(yetkib) & yetkiler[aa][0])!==0)
{
bdiv.find("#formadminekle").find("#"+yetkiler[aa][1]).prop("checked",true);	
}
else
{
bdiv.find("#formadminekle").find("#"+yetkiler[aa][1]).prop("checked",false);		
}	
}	
for (aa=0;aa<yetkilerb.length;aa++)
{
if((strInt(yetkib2) & yetkilerb[aa][0])!==0)
{
bdiv.find("#formadminekle").find("#"+yetkilerb[aa][1]).prop("checked",true);	
}
else
{
bdiv.find("#formadminekle").find("#"+yetkilerb[aa][1]).prop("checked",false);		
}	
}
});
bdiv.find("#admineklekaydetbuton").off("click");
bdiv.find("#admineklekaydetbuton").on("click",function()
{
var nick = bdiv.find("#formadminekle").find("#adminnick").val();
var bilgi = bdiv.find("#formadminekle").find("#bilginotu").val();
var duzey = bdiv.find("#formadminekle").find("#seviye").val();
var nickrenk = bdiv.find("#formadminekle").find("#textnickrenkx1").val();
var yazirenk = bdiv.find("#formadminekle").find("#textyazirenkx1").val();
var yetkib = 0;
var yetkib2 = 0;
var szaman = bdiv.find("#formadminekle").find("#tarihadmin").val();
if(bdiv.find("#formadminekle").find("#suresiz").prop("checked") == true || szaman == "" || szaman == null)
{	
szaman="0";
}
else
{
var myDate = szaman;
myDate = myDate.split(".");
szaman = (new Date( myDate[2], myDate[1] - 1, myDate[0]).getTime()/1E3);
}
if(isNaN(szaman)) szaman="0";
if(nick.trim()=="")
{
dialoguyari("L�tfen Nick giriniz","Uyari",null);
return;	
}
if(bilgi.trim()=="")
{
dialoguyari("L�tfen bilgi notu giriniz","Uyari",null);
return;	
}
if(bdiv.find("#formadminekle").find("#duzenlemodu").html()=="1")
{
for (aa=0;aa<yetkiler.length;aa++)
{
if(bdiv.find("#formadminekle").find("#"+yetkiler[aa][1]).length>0)
{	
if(bdiv.find("#formadminekle").find("#"+yetkiler[aa][1]).prop("checked") == true)
{
yetkib = yetkib+yetkiler[aa][0];
}
}
else
{
if((strInt(blist.yetkib) & yetkiler[aa][0])!==0)
{
yetkib = yetkib+yetkiler[aa][0];
}	
}
}	
for (aa=0;aa<yetkilerb.length;aa++)
{
if(bdiv.find("#formadminekle").find("#"+yetkilerb[aa][1]).length>0)
{	
if(bdiv.find("#formadminekle").find("#"+yetkilerb[aa][1]).prop("checked") == true)
{
yetkib2 = yetkib2+yetkilerb[aa][0];
}
}
else
{
if((strInt(blist.yetkib2) & yetkilerb[aa][0])!==0)
{
yetkib2 = yetkib2+yetkilerb[aa][0];
}	
}
}	
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ADMINISLEM"},{"prm":"DUZENLE"}]};
ghm.veri.push({"prm":nick});
ghm.veri.push({"prm":bilgi});
ghm.veri.push({"prm":duzey});
ghm.veri.push({"prm":nickrenk});
ghm.veri.push({"prm":yazirenk});
ghm.veri.push({"prm":yetkib});
ghm.veri.push({"prm":yetkib2});
ghm.veri.push({"prm":szaman});
if (adminSesRoot) {
    var adminSesIzinleri = {};
    ["ozelses","lobises","masases"].forEach(function(k) {
        adminSesIzinleri[k] = bdiv.find('#admin_'+k).prop('checked') ? 1 : 0;
    });
    ghm.veri.push({"prm":{"sesIzinleri":adminSesIzinleri}});
}
ws.send(jsy(ghm));
}
else
{
for (aa=0;aa<yetkiler.length;aa++)
{
if(bdiv.find("#formadminekle").find("#"+yetkiler[aa][1]).prop("checked") == true)
{
yetkib = yetkib+yetkiler[aa][0];
}
}	
for (aa=0;aa<yetkilerb.length;aa++)
{
if(bdiv.find("#formadminekle").find("#"+yetkilerb[aa][1]).prop("checked") == true)
{
yetkib2 = yetkib2+yetkilerb[aa][0];
}
}
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ADMINISLEM"},{"prm":"EKLE"}]};
ghm.veri.push({"prm":nick});
ghm.veri.push({"prm":bilgi});
ghm.veri.push({"prm":duzey});
ghm.veri.push({"prm":nickrenk});
ghm.veri.push({"prm":yazirenk});
ghm.veri.push({"prm":yetkib});
ghm.veri.push({"prm":yetkib2});
ghm.veri.push({"prm":szaman});
if (adminSesRoot) {
    var adminSesIzinleri = {};
    ["ozelses","lobises","masases"].forEach(function(k) {
        adminSesIzinleri[k] = bdiv.find('#admin_'+k).prop('checked') ? 1 : 0;
    });
    ghm.veri.push({"prm":{"sesIzinleri":adminSesIzinleri}});
}
ws.send(jsy(ghm));	
}
});	
}
if(aid==3)
{
$("#sislem").attr("src","/dj_panel/djapi.php?komut=kontrol");	
abaslik = "DJ Yard�m� - DJ Yay�nc� ��lemleri";
asrc = "yardim/admin.admin.html";
bdiv = maindiv.find("#djislem");
bdiv.find("#adminlistesix").empty();
bdiv.show();
bdiv.find("#formdjekle").hide();	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"DJISLEM"},{"prm":"LISTEAL"}]};
bdiv.find("#arainpnickx2").val("");
bdiv.find("#kesinnick2").prop("checked",false);
bdiv.find("#listeyialbuton").off("click");
bdiv.find("#listeyialbuton").on("click",function(){
bdiv.find("#arainpnickx2").val("");
bdiv.find("#kesinnick2").prop("checked",false);
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"DJISLEM"},{"prm":"LISTEAL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#adminlistesix").off("change");
bdiv.find("#adminlistesix").on("change",function()
{
bdiv.find("#formdjekle").show();
blist = adminx[$(this).val()];
if("undefined" === blist.nickrengi || blist.nickrengi=="")blist.nickrengi="0";
if("undefined" === blist.yazirengi || blist.yazirengi=="")blist.yazirengi="0";
bdiv.find("#formdjekle").find("#duzenlemodu").html("1");
bdiv.find("#formdjekle").find("#ekleyen").val(blist.ekleyen);
bdiv.find("#formdjekle").find("#adminnick").val(blist.nick);
bdiv.find("#formdjekle").find("#adminnick").attr("disabled","disabled");
bdiv.find("#ysifre").val(blist.ysifre);
bdiv.find("#formdjekle").find("#bilginotu").val(blist.bilginotu);
bdiv.find("#formdjekle").find("#ekletarih").val(ntarihcevir(blist.trh));	
bdiv.find("#formdjekle").find("#textnickrenkx1").val(blist.nickrengi);
bdiv.find("#formdjekle").find("#textyazirenkx1").val(blist.yazirengi);
bdiv.find("#ekleTarihDiv").removeClass("Gizli");	
bdiv.find("#ekleyenDiv").removeClass("Gizli");	
if(blist.nickrengi!="0" || blist.yazirengi!="0")
{
bdiv.find("#renkonizleme").css("visibility","visible");
}
else
{
bdiv.find("#renkonizleme").css("visibility","hidden");	
}
yetkib =0;
yetkib2=0;
for (aa=0;aa<yetkiler.length;aa++)
{
if((strInt(blist.yetkib) & yetkiler[aa][0])!==0)
{
bdiv.find("#formdjekle").find("#"+yetkiler[aa][1]).prop("checked",true);	
}
else
{
bdiv.find("#formdjekle").find("#"+yetkiler[aa][1]).prop("checked",false);		
}	
}	
for (aa=0;aa<yetkilerb.length;aa++)
{
if((strInt(blist.yetkib2) & yetkilerb[aa][0])!==0)
{
bdiv.find("#formdjekle").find("#"+yetkilerb[aa][1]).prop("checked",true);	
}
else
{
bdiv.find("#formdjekle").find("#"+yetkilerb[aa][1]).prop("checked",false);		
}	
}
if($("#rsyncon").length<1)$("#sislem").attr("src","/dj_panel/djapi.php?komut=kontrol");
bdiv.find("#renkonizlemenick").attr("class",bdiv.find("#textnickrenkx1").find("option:selected").attr("class"));
bdiv.find("#renkonizlemeyazi").attr("class",bdiv.find("#textyazirenkx1").find("option:selected").attr("class"));
});
bdiv.find("#yenieklebuton").off("click");
bdiv.find("#yenieklebuton").on("click",function()
{
bdiv.find("#formdjekle").show();
bdiv.find("#formdjekle").find("#duzenlemodu").html("0");
bdiv.find("#adminlistesix").prop("selectedIndex", -1);
bdiv.find("#formdjekle").find("#ekleyen").val(mydata.kull);
bdiv.find("#formdjekle").find("#adminnick").val("");
bdiv.find("#formdjekle").find("#adminnick").removeAttr("disabled");
bdiv.find("#formdjekle").find("#bilginotu").val("");
bdiv.find("#formdjekle").find("#ekletarih").val(ntarihcevir((new Date().getTime()/1E3)));	
bdiv.find("#formdjekle").find("#seviye").val("1");
bdiv.find("#formdjekle").find("#textnickrenkx1").val("0");
bdiv.find("#formdjekle").find("#textyazirenkx1").val("0");
bdiv.find("#formdjekle").find("#ysifre").val("");
bdiv.find("#renkonizleme").css("visibility","hidden");
bdiv.find("#ekleTarihDiv").addClass("Gizli");	
bdiv.find("#ekleyenDiv").addClass("Gizli");	
yetkib =0;
yetkib2=0;
if($("#rsyncon").length<1)$("#sislem").attr("src","/dj_panel/djapi.php?komut=kontrol");
});
bdiv.find("#admineklekaydetbuton").off("click");
bdiv.find("#admineklekaydetbuton").on("click",function()
{
var nick = bdiv.find("#formdjekle").find("#adminnick").val();
var bilgi = bdiv.find("#formdjekle").find("#bilginotu").val();
var nickrenk = bdiv.find("#formdjekle").find("#textnickrenkx1").val();
var yazirenk = bdiv.find("#formdjekle").find("#textyazirenkx1").val();
var ysifre = bdiv.find("#formdjekle").find("#ysifre").val();
if(nick.trim()=="")
{
dialoguyari("L�tfen Nick giriniz","Uyari",null);
return;	
}
if(bilgi.trim()=="")
{
dialoguyari("L�tfen bilgi notu giriniz","Uyari",null);
return;	
}
if(bdiv.find("#formdjekle").find("#duzenlemodu").html()=="1")
{
for (aa=0;aa<yetkiler.length;aa++)
{
if(bdiv.find("#formdjekle").find("#"+yetkiler[aa][1]).length>0)
{	
if(bdiv.find("#formdjekle").find("#"+yetkiler[aa][1]).prop("checked") == true)
{
yetkib = yetkib+yetkiler[aa][0];
}
}
else
{
if((strInt(blist.yetkib) & yetkiler[aa][0])!==0)
{
yetkib = yetkib+yetkiler[aa][0];
}	
}
}	
for (aa=0;aa<yetkilerb.length;aa++)
{
if(bdiv.find("#formdjekle").find("#"+yetkilerb[aa][1]).length>0)
{	
if(bdiv.find("#formdjekle").find("#"+yetkilerb[aa][1]).prop("checked") == true)
{
yetkib2 = yetkib2+yetkilerb[aa][0];
}
}
else
{
if((strInt(blist.yetkib2) & yetkilerb[aa][0])!==0)
{
yetkib2 = yetkib2+yetkilerb[aa][0];
}	
}
}	
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"DJISLEM"},{"prm":"DUZENLE"}]};
ghm.veri.push({"prm":nick});
ghm.veri.push({"prm":bilgi});
ghm.veri.push({"prm":nickrenk});
ghm.veri.push({"prm":yazirenk});
ghm.veri.push({"prm":ysifre});
ghm.veri.push({"prm":yetkib});
ghm.veri.push({"prm":yetkib2});
ws.send(jsy(ghm));
}
else
{
 for (aa=0;aa<yetkiler.length;aa++)
{
if(bdiv.find("#formdjekle").find("#"+yetkiler[aa][1]).prop("checked") == true)
{
yetkib = yetkib+yetkiler[aa][0];
}
}	
for (aa=0;aa<yetkilerb.length;aa++)
{
if(bdiv.find("#formdjekle").find("#"+yetkilerb[aa][1]).prop("checked") == true)
{
yetkib2 = yetkib2+yetkilerb[aa][0];
}
}
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"DJISLEM"},{"prm":"EKLE"}]};
ghm.veri.push({"prm":nick});
ghm.veri.push({"prm":bilgi});
ghm.veri.push({"prm":nickrenk});
ghm.veri.push({"prm":yazirenk});
djek = function(ysifrem){
bdiv.find("#ysifre").val(ysifrem);
ghm.veri.push({"prm":ysifrem});
ghm.veri.push({"prm":yetkib});
ghm.veri.push({"prm":yetkib2});
ws.send(jsy(ghm));	
}
$("#sislem").attr("src","/dj_panel/djapi.php?komut=ekle&user="+decodeURI(nick)+"&sfr="+ysifre);
}
});
bdiv.find("#getirbuton").off("click");
bdiv.find("#getirbuton").on("click",function(){
nick = bdiv.find("#arainpnickx2").val();
kesin = "0";
if(bdiv.find("#kesinnick2").prop("checked")==true)kesin = "1";
if(nick.trim()=="")
{
dialoguyari("Aranacak bir nick kutusunu doldurun","Uyari",null);
return;	
}	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"DJISLEM"},{"prm":"NICKARA"},{"prm":nick},{"prm":kesin}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Silinecek Nick Se�in","Uyari",null);	
return;	
}
dialogonay(blist.nick+" kullan�c�n�n djli�i silinecek Emin misiniz?","Onay",function(){
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"DJISLEM"},{"prm":"SIL"}]};
ghm.veri.push({"prm":blist.nick});
ws.send(jsy(ghm));
$("#sislem").attr("src","/dj_panel/djapi.php?komut=sil&user="+blist.nick+"&ysf="+blist.ysifre);	
});
});
}
if(aid==4)
{
abaslik = "DJ Yard�m� - Gold/Premimum ��lemleri";
asrc = "yardim/admin.premium.html";
bdiv = maindiv.find("#premiumislem");
var sesRootAdmin = ((strInt(mydata.lobidata.yetkib) & 33554432) !== 0);
// Root olmayanlar mevcut izinleri g�r�r ama de�i�tiremez.
bdiv.find('#premSesYetkileri input[type=checkbox]').prop('disabled', !sesRootAdmin);
bdiv.find("#premlistesix").empty();
bdiv.show();
bdiv.find("#formpremekle").hide();
bdiv.find("#sayinesne").html("Liste Adeti : <b>0</b>");	
bdiv.find("#sayinesne b").html("0");
bdiv.find("#nickpremara").val("");
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"LISTEAL"}]};
bdiv.find("#listeyialbuton").off("click");
bdiv.find("#listeyialbuton").on("click",function(){
bdiv.find("#nickpremara").val("");
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"LISTEAL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#formpremekle").find("#suresiz").off("change");
bdiv.find("#formpremekle").find("#suresiz").on("change",function(){
if($(this).prop("checked"))
{
bdiv.find("#formpremekle").find("#tarihprem").val("");
bdiv.find("#formpremekle").find("#tarihprem").attr("disabled","disabled");
}
else
{
var dty = (new Date().getTime()/1E3);	
bdiv.find("#formpremekle").find("#tarihprem").val(btarihcevir(dty));	
bdiv.find("#formpremekle").find("#tarihprem").removeAttr("disabled");	
}
});
bdiv.find("#formpremekle").find("#gunhesapla").off("click");
bdiv.find("#formpremekle").find("#gunhesapla").on("click",function(){
dialoginput("G�n Hesaplamas�","G�n�m�zden ka� g�n ilerisi :",function(V){
if(isNaN(V) || V<1 || V>365)
{
bdiv.find("#formpremekle").find("#gunhesapla").trigger("click");
dialoguyari("Hesap edilecek g�n say�s�, 1 ila 365 g�n aras�nda olmal�d�r.","Uyari",null);
return;
}
var sty = new Date(); 
date = new Date();
sty.setDate(date.getDate()+strInt(V));
var dty = (sty.getTime()/1E3);
bdiv.find("#formpremekle").find("#tarihprem").val(btarihcevir(dty));	
bdiv.find("#formpremekle").find("#tarihprem").removeAttr("disabled");
bdiv.find("#formpremekle").find("#suresiz").prop("checked",false);	
$("#modalInput").find("#DlgButonKapat").trigger("click");
});	
});
dpicker(bdiv.find("#formpremekle").find("#tarihprem"));
bdiv.find("#suresizlerbuton").off("click");
bdiv.find("#suresizlerbuton").on("click",function()
{
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"LISTEALSRS"}]};
ws.send(jsy(sonkomut));
});
bdiv.find("#surelilerbuton").off("click");
bdiv.find("#surelilerbuton").on("click",function()
{
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"LISTEALSRL"}]};
ws.send(jsy(sonkomut));
});
bdiv.find("#yaklasanlarbuton").off("click");
bdiv.find("#yaklasanlarbuton").on("click",function()
{
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"LISTEALYK"}]};
ws.send(jsy(sonkomut));
});
bdiv.find("#nickarabuton").off("click");
bdiv.find("#nickarabuton").on("click",function()
{
nick = bdiv.find("#nickpremara").val();	
if(nick.trim()=="")
{
dialoguyari("Aranacak bir nick kutusunu doldurun","Uyari",null);
return;	
}		
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"BUL"},{"prm":nick}]};
ws.send(jsy(sonkomut));
});
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Silinecek Nick Se�in","Uyari",null);	
return;	
}
dialogonay(blist.kull+" kullan�c�n�n premium �yeli�i silinecek Emin misiniz?","Onay",function(){
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"SIL"}]};
ghm.veri.push({"prm":blist.kull});
ws.send(jsy(ghm));	
});
});
bdiv.find("#yenieklebuton").off("click");
bdiv.find("#yenieklebuton").on("click",function()
{
bdiv.find("#formpremekle").show();
bdiv.find("#premlistesix").prop("selectedIndex", -1);
bdiv.find("#formpremekle").find("#duzenlemodu").html("0");
bdiv.find("#formpremekle").find("#premekleyen").val(mydata.kull);
bdiv.find("#formpremekle").find("#premnick").val("");
bdiv.find("#formpremekle").find("#premnick").removeAttr("disabled");
bdiv.find("#formpremekle").find("#premekletarih").val(ntarihcevir((new Date().getTime()/1E3)));	
bdiv.find("#formpremekle").find("#premseviye").val("");
bdiv.find("#formpremekle").find("#tarihprem").val("");
bdiv.find("#formpremekle").find("#tarihprem").attr("disabled","disabled");
bdiv.find("#formpremekle").find("#suresiz").prop("checked",true);	
bdiv.find("#formpremekle").find("#premseviye").val("1");
bdiv.find("#formpremekle").find("#textnickrenkx2").val("0");
bdiv.find("#formpremekle").find("#textyazirenkx2").val("0");
bdiv.find("#formpremekle").find("#premsebep").val("");
["ozelses","lobises","masases"].forEach(function(k) {
    bdiv.find('#prem_'+k).prop('checked', false).prop('disabled', !sesRootAdmin);
});
bdiv.find("#renkonizleme").css("visibility","hidden");
bdiv.find("#ekleTarihDiv").addClass("Gizli");	
bdiv.find("#ekleyenDiv").addClass("Gizli");	
});
bdiv.find("#premeklekaydetbuton").off("click");
bdiv.find("#premeklekaydetbuton").on("click",function()
{
var nick = bdiv.find("#formpremekle").find("#premnick").val();
var bilgi = bdiv.find("#formpremekle").find("#premsebep").val();
var duzey = bdiv.find("#formpremekle").find("#premseviye").val();
var nickrenk = bdiv.find("#formpremekle").find("#textnickrenkx2").val();
var yazirenk = bdiv.find("#formpremekle").find("#textyazirenkx2").val();
var yetkib = 0;
var yetkib2 = 0;
var szaman = bdiv.find("#formpremekle").find("#tarihprem").val();
if(bdiv.find("#formpremekle").find("#suresiz").prop("checked") == true || szaman == "" || szaman == null)
{	
szaman="0";
}
else
{
var myDate = szaman;
myDate = myDate.split(".");
szaman = (new Date( myDate[2], myDate[1] - 1, myDate[0]).getTime()/1E3);
}
if(isNaN(szaman)) szaman="0";
if(nick.trim()=="")
{
dialoguyari("L�tfen Nick giriniz","Uyari",null);
return;	
}
if(bilgi.trim()=="")
{
dialoguyari("L�tfen bilgi notu giriniz","Uyari",null);
return;	
}
if(bdiv.find("#formpremekle").find("#duzenlemodu").html()=="1")
{
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"DUZENLE"}]};
ghm.veri.push({"prm":nick});
ghm.veri.push({"prm":bilgi});
ghm.veri.push({"prm":duzey});
ghm.veri.push({"prm":nickrenk});
ghm.veri.push({"prm":yazirenk});
ghm.veri.push({"prm":szaman});
if (sesRootAdmin) {
    var sesIzinleri = {};
    ["ozelses","lobises","masases"].forEach(function(k) {
        sesIzinleri[k] = bdiv.find('#prem_'+k).prop('checked') ? 1 : 0;
    });
    ghm.veri.push({"prm":{"sesIzinleri":sesIzinleri}});
}
ws.send(jsy(ghm));
}
else
{
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"PREMXISLEM"},{"prm":"EKLE"}]};
ghm.veri.push({"prm":nick});
ghm.veri.push({"prm":bilgi});
ghm.veri.push({"prm":duzey});
ghm.veri.push({"prm":nickrenk});
ghm.veri.push({"prm":yazirenk});
ghm.veri.push({"prm":szaman});
if (sesRootAdmin) {
    var sesIzinleri = {};
    ["ozelses","lobises","masases"].forEach(function(k) {
        sesIzinleri[k] = bdiv.find('#prem_'+k).prop('checked') ? 1 : 0;
    });
    ghm.veri.push({"prm":{"sesIzinleri":sesIzinleri}});
}
ws.send(jsy(ghm));	
}
});	
bdiv.find("#premlistesix").off("change");
bdiv.find("#premlistesix").on("change",function()
{
bdiv.find("#formpremekle").show();
blist = adminx[$(this).val()];
console.log(adminx);
if(blist.nickrengi=="")blist.nickrengi="0";
if(blist.yazirengi=="")blist.yazirengi="0";
bdiv.find("#formpremekle").find("#duzenlemodu").html("1");
bdiv.find("#formpremekle").find("#premekleyen").val(blist.ekleyen);
bdiv.find("#formpremekle").find("#premnick").val(blist.kull);
bdiv.find("#formpremekle").find("#premnick").attr("disabled","disabled");
bdiv.find("#formpremekle").find("#premseviye").val(blist.seviye);
bdiv.find("#formpremekle").find("#premsebep").val(blist.sebep);
["ozelses","lobises","masases"].forEach(function(k) {
    bdiv.find('#prem_'+k).prop('checked', Number(blist[k]) === 1).prop('disabled', !sesRootAdmin);
});
bdiv.find("#formpremekle").find("#premekletarih").val(ntarihcevir(blist.trh));	
bdiv.find("#formpremekle").find("#textnickrenkx2").val(blist.nickrengi);
bdiv.find("#formpremekle").find("#textyazirenkx2").val(blist.yazirengi);
bdiv.find("#renkonizlemenick").attr("class",bdiv.find("#textnickrenkx2").find("option:selected").attr("class"));
bdiv.find("#renkonizlemeyazi").attr("class",bdiv.find("#textyazirenkx2").find("option:selected").attr("class"));
bdiv.find("#ekleTarihDiv").removeClass("Gizli");	
bdiv.find("#ekleyenDiv").removeClass("Gizli");
if(blist.bitis == 0)
{
bdiv.find("#formpremekle").find("#tarihprem").val("");
bdiv.find("#formpremekle").find("#tarihprem").attr("disabled","disabled");
bdiv.find("#formpremekle").find("#suresiz").prop("checked",true);
}
else
{
bdiv.find("#formpremekle").find("#tarihprem").val(btarihcevir(blist.bitis));
bdiv.find("#formpremekle").find("#tarihprem").removeAttr("disabled");
bdiv.find("#formpremekle").find("#suresiz").prop("checked",false);
}
});
}
if(aid==5)
{
abaslik = "Nick Yard�m� - Kullanc� ��lemleri";
asrc = "yardim/admin.nick.html";
bdiv = maindiv.find("#adminnickislem");
bdiv.find("#sayinesne").html("Liste Adeti : <b>0</b>");	
bdiv.find("#sayinesne b").html("0");
bdiv.find("#nicklistesix").empty();
bdiv.show();
bdiv.find("fieldset").hide();
bdiv.find("fieldset").first().show();
bdiv.find("#nickislemara").val("");
bdiv.find("#kesinnick").prop("checked",false);
bdiv.find("#mailara").val("");
bdiv.find("#kesinmail").prop("checked",false);
bdiv.find("#adara").val("");
bdiv.find("#kesinad").prop("checked",false);
bdiv.find("#soyadara").val("");
bdiv.find("#kesinsoyad").prop("checked",false);
bdiv.find("#sonipara").val("");
bdiv.find("#kesinip").prop("checked",false);
bdiv.find("#sonXXbuton").off("click");
bdiv.find("#sonXXbuton").on("click",function()
{
bdiv.find("fieldset").hide();
bdiv.find("fieldset").first().show();
bdiv.find("#nickislemara").val("");
bdiv.find("#kesinnick").prop("checked",false);
bdiv.find("#mailara").val("");
bdiv.find("#kesinmail").prop("checked",false);
bdiv.find("#adara").val("");
bdiv.find("#kesinad").prop("checked",false);
bdiv.find("#soyadara").val("");
bdiv.find("#kesinsoyad").prop("checked",false);
bdiv.find("#sonipara").val("");
bdiv.find("#kesinip").prop("checked",false);
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKXISLEM"},{"prm":"NICKARASONXX"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#nicklistesix").off("change");
bdiv.find("#nicklistesix").on("change",function()
{
bdiv.find("#formnickbilgiduzenle").show();
blist = adminx[$(this).val()];
bdiv.find("#formnickbilgiduzenle").find("#avataryok").hide();
bdiv.find("#formnickbilgiduzenle").find("#avatarvar").hide();
bdiv.find("#formnickbilgiduzenle").find("#textnick").val(blist.kull);
bdiv.find("#formnickbilgiduzenle").find("#textip").val(blist.sonip);
bdiv.find("#formnickbilgiduzenle").find("#textipk").val(blist.kytip);
bdiv.find("#formnickbilgiduzenle").find("#textkayittar").val(ntarihcevir(blist.kyttr));
if("undefined" === typeof blist.sncks || null === blist.sncks){sncks = "(Bilinmiyor)"} else{sncks = ntarihcevir(blist.sncks)}
bdiv.find("#formnickbilgiduzenle").find("#textsoncikis").val(sncks);
bdiv.find("#formnickbilgiduzenle").find("#texttoplamonline").val(blist.toplamonline);
bdiv.find("#formnickbilgiduzenle").find("#textmail").val(blist.mail);
if(blist.ad=="0")blist.ad="";
if(blist.soyad=="0")blist.soyad="";
bdiv.find("#formnickbilgiduzenle").find("#textisim").val(blist.ad);
bdiv.find("#formnickbilgiduzenle").find("#textsoyad").val(blist.soyad);
bdiv.find("#formnickbilgiduzenle").find("#textcins").val(blist.cins);
bdiv.find("#formnickbilgiduzenle").find("#textnoexp").val(blist.noexpire);
if(blist.avtr == "0" || blist.avtr == "")
{
bdiv.find("#formnickbilgiduzenle").find("#avataryok").show();	
}
else
{
bdiv.find("#formnickbilgiduzenle").find("#avatarvar").show();
bdiv.find("#formnickbilgiduzenle").find("#avatarvarimg").attr("src",blist.avtr);	
}
bdiv.find("#formnickbilgiduzenle").find("#textnick").attr("style","width:65%");
var kopidiv = `<button id="kopi" class="btn btn-secondary" style="width:35%">Kopyala</button>`;
bdiv.find("#formnickbilgiduzenle").find("#textnick").after(kopidiv);

bdiv.find("#formnickbilgiduzenle").find("#kopi").off("click");
bdiv.find("#formnickbilgiduzenle").find("#kopi").on("click",function()
{
    var nickValue = bdiv.find("#formnickbilgiduzenle").find("#textnick").val();
    if (nickValue) {
        navigator.clipboard.writeText(nickValue).then(function() {
            var originalText = $("#formnickbilgiduzenle").find("#kopi").text();
            $("#kopi").text("Kopyaland�!").removeClass("btn-primary").addClass("btn-success").attr("disabled","disabled");
            setTimeout(function() {
                $("#formnickbilgiduzenle").find("#kopi").text(originalText).removeClass("btn-success").addClass("btn-primary").removeAttr("disabled");
            }, 1500);
            
        }).catch(function(err) {
            console.error("Kopyalama ba�ar�s�z oldu: ", err);
        });
    }
});


});


bdiv.find("#nickbilgikaydetbuton").off("click");
bdiv.find("#nickbilgikaydetbuton").on("click",function()
{
var nick = blist.kull,
mail = bdiv.find("#formnickbilgiduzenle").find("#textmail").val(),
ad = bdiv.find("#formnickbilgiduzenle").find("#textisim").val(),
soyad = bdiv.find("#formnickbilgiduzenle").find("#textsoyad").val(),
cins = bdiv.find("#formnickbilgiduzenle").find("#textcins").val(),
noexp = bdiv.find("#formnickbilgiduzenle").find("#textnoexp").val();
if(mail =="" || !validateEmail(mail))
{
dialoguyari("Ge�erli Bir mail adresi giriniz.","Hata",null);
return;		
}
if(cins=="0")
{
dialoguyari("Cinsiyet Se�iniz.","Hata",null);
return;		
}
komut = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKXISLEM"},{"prm":"DUZENLE"},{"prm":nick},{"prm":mail},{"prm":ad},{"prm":soyad},{"prm":cins},{"prm":noexp}]};
ws.send(jsy(komut));
});
bdiv.find("#avatardegisbuton").off("click");
bdiv.find("#avatardegisbuton").on("click",function()
{
dialoginput(blist.kull+" Avatar bilgisi de�i�tir","Avatar Url",function(S){
if(S=="")
{
dialoguyari("L�tfen url belirtiniz","Hata",function(){$("#modalInput").find("#DlgInputStr").focus()});
return;
}
if(S=="0")
{
dialoguyari("Bu i�lem i�in avatar silme butonu kullan�n","Hata",function(){$("#modalInput").find("#DlgInputStr").focus()});
return;
}
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKXISLEM"},{"prm":"AVATARDEGIS"},{"prm":blist.kull},{"prm":S}]}));
$("#modalInput").find("#DlgButonKapat").trigger("click");
})	
$("#modalInput").find("#DlgInputStr").val(blist.avtr);		
});
bdiv.find("#avatarsilbuton").off("click");
bdiv.find("#avatarsilbuton").on("click",function()
{
dialogonay(blist.kull+" kullan�c�n�n avatar� silinecek Emin misiniz?","Onay",function(){
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKXISLEM"},{"prm":"AVATARSIL"},{"prm":blist.kull}]}));	
});	
});
bdiv.find("#nickbanla").off("click");
bdiv.find("#nickbanla").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Bir Nick Se�in","Uyari",null);	
return;	
}
var nick = blist.kull;
banp(nick);
});
bdiv.find("#nickbanlasuresiz").off("click");
bdiv.find("#nickbanlasuresiz").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Bir Nick Se�in","Uyari",null);	
return;	
}
var nick = blist.kull;
banps(nick);
});
bdiv.find("#nickpuandegisbuton").off("click");
bdiv.find("#nickpuandegisbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Bir Nick Se�in","Uyari",null);	
return;	
}
bdiv.find("fieldset").hide();
bdiv.find("fieldset").first().show();
var nick = blist.kull;
bdiv.find("#formnickpuanduzenle").show();
bdiv.find("#formnickpuanduzenle").find("#textnick4").val(nick);
bdiv.find("#formnickpuanduzenle").find("#textpuan").val(blist.puan);
bdiv.find("#formnickpuanduzenle").find("#textpuanism").val(blist.puanismarla);
bdiv.find("#formnickpuanduzenle").find("#textkazandigi").val(blist.kzndg);
bdiv.find("#formnickpuanduzenle").find("#textkaybettigi").val(blist.kybtt);
bdiv.find("#formnickpuanduzenle").find("#textyarimbiraktigi").val(blist.yrmbrk);
});
bdiv.find("#nickpuankaydetbuton").off("click");
bdiv.find("#nickpuankaydetbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Bir Nick Se�in","Uyari",null);	
return;	
}
var nick = blist.kull;	
puan = bdiv.find("#formnickpuanduzenle").find("#textpuan").val();
ismarp = bdiv.find("#formnickpuanduzenle").find("#textpuanism").val();
kazand = bdiv.find("#formnickpuanduzenle").find("#textkazandigi").val();
kaybet = bdiv.find("#formnickpuanduzenle").find("#textkaybettigi").val();
yarimb = bdiv.find("#formnickpuanduzenle").find("#textyarimbiraktigi").val();
if(puan=="" || isNaN(puan))
{
dialoguyari("Ge�erli bir Puan girin","Uyari",null);	
return;	
}
if(ismarp=="" || isNaN(ismarp))
{
dialoguyari("Ge�erli bir �smarlama Puan� girin","Uyari",null);	
return;	
}
if(kazand=="" || isNaN(kazand))
{
dialoguyari("Ge�erli bir Kazand��� Say� girin","Uyari",null);	
return;	
}
if(kaybet=="" || isNaN(kaybet))
{
dialoguyari("Ge�erli bir Kaybetti�i Say� girin","Uyari",null);	
return;	
}
if(yarimb=="" || isNaN(yarimb))
{
dialoguyari("Ge�erli bir Yar�m B�rakt��� Say� girin","Uyari",null);	
return;	
}
komut = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKXISLEM"},{"prm":"PUANDUZENLE"},{"prm":nick},{"prm":puan},{"prm":ismarp},{"prm":kazand},{"prm":kaybet},{"prm":yarimb}]};
ws.send(jsy(komut));	
});
bdiv.find("#nickdegisbuton").off("click");
bdiv.find("#nickdegisbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Bir Nick Se�in","Uyari",null);	
return;	
}
bdiv.find("fieldset").hide();
bdiv.find("fieldset").first().show();
var nick = blist.kull;
bdiv.find("#formnickxduzenle").show();
bdiv.find("#formnickxduzenle").find("#yeninick").val("");
bdiv.find("#formnickxduzenle").find("#textnick3").val(nick);
});
bdiv.find("#nickkaydetbuton").off("click");
bdiv.find("#nickkaydetbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Bir Nick Se�in","Uyari",null);	
return;	
}
var nick = blist.kull;	
ynick = bdiv.find("#formnickxduzenle").find("#yeninick").val();
if(ynick=="")
{
dialoguyari("Ge�erli bir Nick girin","Uyari",null);	
return;	
}
komut = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKXISLEM"},{"prm":"NICKDEGIS"},{"prm":nick},{"prm":ynick}]};
ws.send(jsy(komut));	
});
bdiv.find("#sifredegisbuton").off("click");
bdiv.find("#sifredegisbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Bir Nick Se�in","Uyari",null);	
return;	
}
bdiv.find("fieldset").hide();
bdiv.find("fieldset").first().show();
var nick = blist.kull;
bdiv.find("#formnicksifreduzenle").show();
bdiv.find("#formnicksifreduzenle").find("#yenisifre").val("");
bdiv.find("#formnicksifreduzenle").find("#textnick2").val(nick);
});
bdiv.find("#nicksifrekaydetbuton").off("click");
bdiv.find("#nicksifrekaydetbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Bir Nick Se�in","Uyari",null);	
return;	
}
var nick = blist.kull;	
sifre = bdiv.find("#formnicksifreduzenle").find("#yenisifre").val();
if(sifre=="")
{
dialoguyari("Ge�erli bir �ifre girin","Uyari",null);	
return;	
}
komut = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKXISLEM"},{"prm":"SIFREDEGIS"},{"prm":nick},{"prm":sifre}]};
ws.send(jsy(komut));	
});
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Silinecek Nick Se�in","Uyari",null);	
return;	
}
var nick = blist.kull;
dialogonay(nick+" kullan�c�s� silinecek Emin misiniz?","Onay",function(){
komut = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKXISLEM"},{"prm":"SIL"},{"prm":nick}]};
ws.send(jsy(komut));	
})	
});
bdiv.find("#getirbuton").off("click");
bdiv.find("#getirbuton").on("click",function()
{
var nicka = bdiv.find("#nickislemara").val(),
email = bdiv.find("#mailara").val(),
adara = bdiv.find("#adara").val(),
soyadara = bdiv.find("#soyadara").val(),
sonipara = bdiv.find("#sonipara").val();
true == bdiv.find("#kesinnick").prop("checked") ? kesnick=1 : kesnick = 0;
true == bdiv.find("#kesinmail").prop("checked") ? kesmail=1 : kesmail = 0;
true == bdiv.find("#kesinad").prop("checked") ? kesad=1 : kesad = 0;
true == bdiv.find("#kesinsoyad").prop("checked") ? kessad=1 : kessad = 0;
true == bdiv.find("#kesinip").prop("checked") ? kesip=1 : kesip = 0;
if(nicka == "" && email =="" && adara == "" && soyadara == "" && sonipara == "")
{
dialoguyari("En az bir alan� doldurun","Hata",null);
return;	
}
sonkomut = 	{ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKXISLEM"},{"prm":"NICKARA"},{"prm":nicka},{"prm":email},{"prm":adara},{"prm":soyadara},{"prm":sonipara},{"prm":kesnick},{"prm":kesmail},{"prm":kesad},{"prm":kessad},{"prm":kesip}]};
ws.send(jsy(sonkomut));	
});
}
if(aid==6)
{
abaslik = "Nick Renk Yard�m� - Nick Renk ��lemleri";
asrc = "yardim/admin.nickrenk.html";
bdiv = maindiv.find("#adminnickrenkyonetimi");
bdiv.find("#sayinesne").html("Liste Adeti : <b>0</b>");	
bdiv.find("#sayinesne b").html("0");
bdiv.find("#nickrenklerilistesix").empty();
bdiv.show();
dpicker(bdiv.find("#formnickrenkleriekle").find("#tarihnickrenk"));
bdiv.find("fieldset").hide();
bdiv.find("fieldset").first().show();
bdiv.find("#listeyialbuton").off("click");
bdiv.find("#listeyialbuton").on("click",function(){
bdiv.find("#nickrenkleriara").val("");
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKRENKLERIXISLEM"},{"prm":"LISTEAL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#suresizlerbuton").off("click");
bdiv.find("#suresizlerbuton").on("click",function(){
bdiv.find("#nickrenkleriara").val("");
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKRENKLERIXISLEM"},{"prm":"LISTEALSRS"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#surelilerbuton").off("click");
bdiv.find("#surelilerbuton").on("click",function(){
bdiv.find("#nickrenkleriara").val("");
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKRENKLERIXISLEM"},{"prm":"LISTEALSRL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#yaklasanlarbuton").off("click");
bdiv.find("#yaklasanlarbuton").on("click",function(){
bdiv.find("#nickrenkleriara").val("");
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKRENKLERIXISLEM"},{"prm":"LISTEALYK"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#nickarabuton").off("click");
bdiv.find("#nickarabuton").on("click",function()
{
nick = bdiv.find("#nickrenkleriara").val();	
if(nick.trim()=="")
{
dialoguyari("Aranacak bir nick kutusunu doldurun","Uyari",null);
return;	
}		
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKRENKLERIXISLEM"},{"prm":"BUL"},{"prm":nick}]};
ws.send(jsy(sonkomut));
});
bdiv.find("#gecenlerbuton").off("click");
bdiv.find("#gecenlerbuton").on("click",function(){
bdiv.find("#nickrenkleriara").val("");
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKRENKLERIXISLEM"},{"prm":"LISTEALGC"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#nickrenklerilistesix").off("change");
bdiv.find("#nickrenklerilistesix").on("change",function()
{
bdiv.find("#formnickrenkleriekle").show();
bdiv.find("#ekleTarihDiv").removeClass("Gizli");
bdiv.find("#ekleyenDiv").removeClass("Gizli");	
blist = adminx[$(this).val()];
bdiv.find("#formnickrenkleriekle").find("#duzenlemodu").html("1");
bdiv.find("#formnickrenkleriekle").find("#nickrenkekleyen").val(blist.ekleyen);
bdiv.find("#formnickrenkleriekle").find("#nickrenknick").val(blist.kull);
bdiv.find("#formnickrenkleriekle").find("#nickrenknick").attr("disabled","disabled");
bdiv.find("#formnickrenkleriekle").find("#nickrenksebep").val(blist.sebep);
bdiv.find("#formnickrenkleriekle").find("#renkekletarih").val(ntarihcevir(blist.trh));
bdiv.find("#formnickrenkleriekle").find("#textnickrenk").val(blist.nickrengi);
bdiv.find("#formnickrenkleriekle").find("#textyazirenk").val(blist.yazirengi);
if(blist.nickrengi!="0" || blist.yazirengi!="0")
{
bdiv.find("#renkonizleme").css("visibility","visible");
}
else
{
bdiv.find("#renkonizleme").css("visibility","hidden");	
}
bdiv.find("#renkonizlemenick").attr("class",bdiv.find("#textnickrenk").find("option:selected").attr("class"));
bdiv.find("#renkonizlemeyazi").attr("class",bdiv.find("#textyazirenk").find("option:selected").attr("class"));
if(blist.bitis == 0)
{
bdiv.find("#formnickrenkleriekle").find("#tarihnickrenk").val("");
bdiv.find("#formnickrenkleriekle").find("#tarihnickrenk").attr("disabled","disabled");
bdiv.find("#formnickrenkleriekle").find("#suresiz").prop("checked",true);
}
else
{
bdiv.find("#formnickrenkleriekle").find("#tarihnickrenk").val(btarihcevir(blist.bitis));
bdiv.find("#formnickrenkleriekle").find("#tarihnickrenk").removeAttr("disabled");
bdiv.find("#formnickrenkleriekle").find("#suresiz").prop("checked",false);
}
});
bdiv.find("#formnickrenkleriekle").find("#suresiz").off("change");
bdiv.find("#formnickrenkleriekle").find("#suresiz").on("change",function(){
if($(this).prop("checked"))
{
bdiv.find("#formnickrenkleriekle").find("#tarihnickrenk").val("");
bdiv.find("#formnickrenkleriekle").find("#tarihnickrenk").attr("disabled","disabled");
}
else
{
var dty = (new Date().getTime()/1E3);	
bdiv.find("#formnickrenkleriekle").find("#tarihnickrenk").val(btarihcevir(dty));	
bdiv.find("#formnickrenkleriekle").find("#tarihnickrenk").removeAttr("disabled");	
}
});
bdiv.find("#yenieklebuton").off("click");
bdiv.find("#yenieklebuton").on("click",function()
{
bdiv.find("#formnickrenkleriekle").show();
bdiv.find("#nickrenklerilistesix").prop("selectedIndex", -1);
bdiv.find("#formnickrenkleriekle").find("#duzenlemodu").html("0");
bdiv.find("#ekleTarihDiv").addClass("Gizli");
bdiv.find("#ekleyenDiv").addClass("Gizli");	
bdiv.find("#formnickrenkleriekle").find("#nickrenknick").val("");
bdiv.find("#formnickrenkleriekle").find("#nickrenknick").removeAttr("disabled");
bdiv.find("#formnickrenkleriekle").find("#nickrenksebep").val("");
bdiv.find("#formnickrenkleriekle").find("#textnickrenk").val("0");
bdiv.find("#formnickrenkleriekle").find("#textyazirenk").val("0");
bdiv.find("#renkonizleme").css("visibility","hidden");
});
bdiv.find("#nickrenkeklekaydetbuton").off("click");
bdiv.find("#nickrenkeklekaydetbuton").on("click",function()
{
var nick = bdiv.find("#formnickrenkleriekle").find("#nickrenknick").val();
var bilgi = bdiv.find("#formnickrenkleriekle").find("#nickrenksebep").val();
var nickrenk = bdiv.find("#formnickrenkleriekle").find("#textnickrenk").val();
var yazirenk = bdiv.find("#formnickrenkleriekle").find("#textyazirenk").val();
var szaman = bdiv.find("#formnickrenkleriekle").find("#tarihnickrenk").val();
if(bdiv.find("#formnickrenkleriekle").find("#suresiz").prop("checked") == true || szaman == "" || szaman == null)
{	
szaman="0";
}
else
{
var myDate = szaman;
myDate = myDate.split(".");
szaman = (new Date( myDate[2], myDate[1] - 1, myDate[0]).getTime()/1E3);
}
if(isNaN(szaman)) szaman="0";

if(nick.trim()=="")
{
dialoguyari("L�tfen Nick giriniz","Uyari",null);
return;	
}
if(bilgi.trim()=="")
{
dialoguyari("L�tfen sebep notu giriniz","Uyari",null);
return;	
}
if(bdiv.find("#formnickrenkleriekle").find("#duzenlemodu").html()=="1")
{
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKRENKLERIXISLEM"},{"prm":"DUZENLE"}]};
ghm.veri.push({"prm":nick});
ghm.veri.push({"prm":bilgi});
ghm.veri.push({"prm":nickrenk});
ghm.veri.push({"prm":yazirenk});
ghm.veri.push({"prm":szaman});
ws.send(jsy(ghm));
}	
else
{
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKRENKLERIXISLEM"},{"prm":"EKLE"}]};
ghm.veri.push({"prm":nick});
ghm.veri.push({"prm":bilgi});
ghm.veri.push({"prm":nickrenk});
ghm.veri.push({"prm":yazirenk});
ghm.veri.push({"prm":szaman});
ws.send(jsy(ghm));	
}
})
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Renk silinecek Nick Se�in","Uyari",null);	
return;	
}
dialogonay(blist.kull+" kullan�c�n�n renk silinecek Emin misiniz?","Onay",function(){
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKRENKLERIXISLEM"},{"prm":"SIL"}]};
ghm.veri.push({"prm":blist.kull});
ws.send(jsy(ghm));	
});
});
bdiv.find("#formnickrenkleriekle").find("#gunhesapla").off("click");
bdiv.find("#formnickrenkleriekle").find("#gunhesapla").on("click",function(){
dialoginput("G�n Hesaplamas�","G�n�m�zden ka� g�n ilerisi :",function(V){
if(isNaN(V) || V<1 || V>365)
{
bdiv.find("#formnickrenkleriekle").find("#gunhesapla").trigger("click");
dialoguyari("Hesap edilecek g�n say�s�, 1 ila 365 g�n aras�nda olmal�d�r.","Uyari",null);
return;
}
var sty = new Date(); 
date = new Date();
sty.setDate(date.getDate()+strInt(V));
var dty = (sty.getTime()/1E3);
bdiv.find("#formnickrenkleriekle").find("#tarihnickrenk").val(btarihcevir(dty));	
bdiv.find("#formnickrenkleriekle").find("#tarihnickrenk").removeAttr("disabled");
bdiv.find("#formnickrenkleriekle").find("#suresiz").prop("checked",false);	
$("#modalInput").find("#DlgButonKapat").trigger("click");
});	
});
}
if(aid==248){
 abaslik='Nick De�i�im Talebi';asrc='yardim/admin.nickonay.html';
 nickTalepPanelAc(maindiv.find('#adminnickdegistalep'));
}
if(aid==7)
{
abaslik = "Nick Onay Yard�m� - Nick Onay ��lemleri";
asrc ="yardim/admin.nickonay.html";
bdiv = maindiv.find("#adminnickonayislem");
bdiv.find("#sayinesne").html("Liste Adeti : <b>0</b>");	
bdiv.find("#sayinesne b").html("0");
bdiv.find("#nickonaylistesix").empty();
bdiv.show();
bdiv.find("#listeyialbuton").off("click");
bdiv.find("#listeyialbuton").on("click",function(){
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKONAYLAISLEM"},{"prm":"LISTEAL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#ipkayitbuton").off("click");
bdiv.find("#ipkayitbuton").on("click",function(){
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Nick Se�in","Uyari",null);	
return;	
}	
sonkomt = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKONAYLAISLEM"},{"prm":"AYNIIPLER"},{"prm":blist.kull}]};
ws.send(jsy(sonkomt));	
});	
bdiv.find("#mailkayitbuton").off("click");
bdiv.find("#mailkayitbuton").on("click",function(){
	if("undefined" === typeof blist || null === blist)
{
dialoguyari("Nick Se�in","Uyari",null);	
return;	
}
sonkomt = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKONAYLAISLEM"},{"prm":"AYNIMAILLER"},{"prm":blist.kull}]};
ws.send(jsy(sonkomt));	
});	
bdiv.find("#nickonaylistesix").off("change");
bdiv.find("#nickonaylistesix").on("change",function()
{
blist = adminx[$(this).val()];	
bdiv.find("#formnickbilgigor").show();
bdiv.find("#formnickbilgigor").find("#textnickonay").val(blist.kull);
bdiv.find("#formnickbilgigor").find("#textiponay").val(blist.sonip);
bdiv.find("#formnickbilgigor").find("#textipkonay").val(blist.kytip);
if(blist.sncks !="0"){blist.sncks = btarihcevir(blist.sncks);} else {blist.sncks = "(Bilinmiyor)"}
bdiv.find("#formnickbilgigor").find("#textkayittaronay").val(btarihcevir(blist.kyttr));
bdiv.find("#formnickbilgigor").find("#textsoncikisonay").val(blist.sncks);
bdiv.find("#formnickbilgigor").find("#textmailonay").val(blist.mail);
var cins="Bilinmiyor";
if(blist.cins=="1")cins="Erkek";
if(blist.cins=="2")cins="Bayan";
bdiv.find("#formnickbilgigor").find("#textcinsonay").val(cins);
});	
bdiv.find("#onaylabuton").off("click");
bdiv.find("#onaylabuton").on("click",function(){
	if("undefined" === typeof blist || null === blist)
{
dialoguyari("Nick Se�in","Uyari",null);	
return;	
}
sonkomt = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKONAYLAISLEM"},{"prm":"KAYITONAYLA"},{"prm":blist.kull}]};
ws.send(jsy(sonkomt));	
});	
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function(){
	if("undefined" === typeof blist || null === blist)
{
dialoguyari("Nick Se�in","Uyari",null);	
return;	
}
dialogonay(blist.kull+" kullan�c� silinecek Emin misiniz?","Onay",function(){
sonkomt = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"NICKONAYLAISLEM"},{"prm":"KAYITSIL"},{"prm":blist.kull}]};
ws.send(jsy(sonkomt));	
});
});	
}
if(aid==8)
{
abaslik = "Masa �kon Yard�m� - Masa �kon Numara ��lemleri";
asrc ="yardim/admin.nickonay.html";
bdiv = maindiv.find("#adminmasanoyonetimi");
bdiv.find("#sayinesne").html("Liste Adeti : <b>0</b>");	
bdiv.find("#sayinesne b").html("0");
bdiv.find("#ozelmasalerilistesix").empty();
bdiv.show();
bdiv.find("#ozelmasaleriara").val("");	
bdiv.find("#listeyialbuton").off("click");
bdiv.find("#listeyialbuton").on("click",function(){
bdiv.find("#ozelmasaleriara").val("");
bdiv.find("#formozelmasaleriekle").hide();		
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASARENKLERIXISLEM"},{"prm":"LISTEAL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#suresizlerbuton").off("click");
bdiv.find("#suresizlerbuton").on("click",function(){
bdiv.find("#ozelmasaleriara").val("");	
bdiv.find("#formozelmasaleriekle").hide();
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASARENKLERIXISLEM"},{"prm":"LISTEALSRS"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#surelilerbuton").off("click");
bdiv.find("#surelilerbuton").on("click",function(){
bdiv.find("#formozelmasaleriekle").hide();
bdiv.find("#ozelmasaleriara").val("");	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASARENKLERIXISLEM"},{"prm":"LISTEALSRL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#yaklasanlarbuton").off("click");
bdiv.find("#yaklasanlarbuton").on("click",function(){
bdiv.find("#ozelmasaleriara").val("");	
bdiv.find("#formozelmasaleriekle").hide();
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASARENKLERIXISLEM"},{"prm":"LISTEALYK"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#nickarabuton").off("click");
bdiv.find("#nickarabuton").on("click",function(){
bdiv.find("#formozelmasaleriekle").hide();	
nick = bdiv.find("#ozelmasaleriara").val();	
if(nick.trim()=="")
{
dialoguyari("Aranacak nick kutusunu doldurun","Uyari",null);
return;	
}
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASARENKLERIXISLEM"},{"prm":"BUL"},{"prm":nick}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#ozelmasalerilistesix").off("change");
bdiv.find("#ozelmasalerilistesix").on("change",function()
{
bdiv.find("#formozelmasaleriekle").show();
bdiv.find("#formozelmasaleriekle").find("#duzenlemodu").html("1");
blist = adminx[$(this).val()];
bdiv.find("#ozelmasaekleyen").val(blist.ekleyen);
bdiv.find("#ozelmasatarih").val(ntarihcevir(blist.trh));
bdiv.find("#ozelmasanick").val(blist.kull);
bdiv.find("#formozelmasaleriekle").find("#ozelmasanick").attr("disabled","disabled");
bdiv.find("#textayar1").val(blist.mno);
bdiv.find("#textayar2").val(blist.mname);
bdiv.find("#iconsecim").val(blist.icon);
bdiv.find("#ekleTarihDiv").removeClass("Gizli");	
bdiv.find("#ekleyenDiv").removeClass("Gizli");	
if(blist.icon != "0")
{
bdiv.find("#iconsecimdiv").css({'visibility':'visible'});
bdiv.find("#icononizleme").attr("style","width:50px;height:50px;background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;background-image:url("+window.AyarMasaNumaraResimListe[strInt(blist.icon)-1][1]+")");
}
else
{
bdiv.find("#iconsecimdiv").css({'visibility':'hidden'});		
}
if(blist.bitis == 0)
{
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").val("");
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").attr("disabled","disabled");
bdiv.find("#formozelmasaleriekle").find("#suresiz").prop("checked",true);
}
else
{
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").val(btarihcevir(blist.bitis));
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").removeAttr("disabled");
bdiv.find("#formozelmasaleriekle").find("#suresiz").prop("checked",false);
}
});
bdiv.find("#iconsecim").off("change");
bdiv.find("#iconsecim").on("change",function()
{
var bicon = $(this).val();	
if(bicon != "0")
{
bdiv.find("#iconsecimdiv").css({'visibility':'visible'});
bdiv.find("#icononizleme").attr("style","width:50px;height:50px;background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;background-image:url("+window.AyarMasaNumaraResimListe[strInt(bicon)-1][1]+")");
}
else
{
bdiv.find("#iconsecimdiv").css({'visibility':'hidden'});		
}
})
bdiv.find("#formozelmasaleriekle").find("#suresiz").off("change");
bdiv.find("#formozelmasaleriekle").find("#suresiz").on("change",function(){
if($(this).prop("checked"))
{
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").val("");
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").attr("disabled","disabled");
}
else
{
var dty = (new Date().getTime()/1E3);	
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").val(btarihcevir(dty));	
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").removeAttr("disabled");	
}
});
bdiv.find("#formozelmasaleriekle").find("#gunhesapla").off("click");
bdiv.find("#formozelmasaleriekle").find("#gunhesapla").on("click",function(){
dialoginput("G�n Hesaplamas�","G�n�m�zden ka� g�n ilerisi :",function(V){
if(isNaN(V) || V<1 || V>365)
{
bdiv.find("#formozelmasaleriekle").find("#gunhesapla").trigger("click");
dialoguyari("Hesap edilecek g�n say�s�, 1 ila 365 g�n aras�nda olmal�d�r.","Uyari",null);
return;
}
var sty = new Date(); 
date = new Date();
sty.setDate(date.getDate()+strInt(V));
var dty = (sty.getTime()/1E3);
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").val(btarihcevir(dty));	
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").removeAttr("disabled");
bdiv.find("#formozelmasaleriekle").find("#suresiz").prop("checked",false);	
$("#modalInput").find("#DlgButonKapat").trigger("click");
});	
});
dpicker(bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa"));
bdiv.find("#yenieklebuton").off("click");
bdiv.find("#yenieklebuton").on("click",function(){
bdiv.find("#formozelmasaleriekle").show();
bdiv.find("#ozelmasalerilistesix").prop("selectedIndex", -1);
bdiv.find("#formozelmasaleriekle").find("#duzenlemodu").html("0");
bdiv.find("#formozelmasaleriekle").find("#ekleyen").val(mydata.kull);
bdiv.find("#formozelmasaleriekle").find("#ozelmasanick").val("");
bdiv.find("#formozelmasaleriekle").find("#textayar1").val("");
bdiv.find("#formozelmasaleriekle").find("#textayar2").val("");
bdiv.find("#formozelmasaleriekle").find("#ozelmasanick").removeAttr("disabled");
bdiv.find("#formozelmasaleriekle").find("#ekletarih").val(ntarihcevir((new Date().getTime()/1E3)));	
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").val("");
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").attr("disabled","disabled");
bdiv.find("#formozelmasaleriekle").find("#suresiz").prop("checked",true);
bdiv.find("#ekleTarihDiv").addClass("Gizli");	
bdiv.find("#ekleyenDiv").addClass("Gizli");	
bdiv.find("#iconsecim").val("0");
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").val(btarihcevir((new Date().getTime()/1E3)));
bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").removeAttr("disabled");
bdiv.find("#formozelmasaleriekle").find("#suresiz").prop("checked",false);
bdiv.find("#iconsecimdiv").css({'visibility':'hidden'});
});
bdiv.find("#ozelmasaeklekaydetbuton").off("click");
bdiv.find("#ozelmasaeklekaydetbuton").on("click",function(){
nick = bdiv.find("#formozelmasaleriekle").find("#ozelmasanick").val();
Mno = bdiv.find("#formozelmasaleriekle").find("#textayar1").val();
mname = bdiv.find("#formozelmasaleriekle").find("#textayar2").val();
Mno = parseInt(Mno);
if(isNaN(Mno)) Mno="";
ikon = bdiv.find("#formozelmasaleriekle").find("#iconsecim").val();
szaman = bdiv.find("#formozelmasaleriekle").find("#tarihozelmasa").val();
if(bdiv.find("#formadminekle").find("#suresiz").prop("checked") == true || szaman == "" || szaman == null)
{	
szaman="0";
}
else
{
var myDate = szaman;
myDate = myDate.split(".");
szaman = (new Date( myDate[2], myDate[1] - 1, myDate[0]).getTime()/1E3);
}
if(isNaN(szaman)) szaman="0";
if(Mno=="" && ikon == "0")
{
dialoguyari("Masa No, ikon en az birisi se�ilmeli","Hata",null);	
return;	
}
if(bdiv.find("#formozelmasaleriekle").find("#duzenlemodu").html()=="1")
{	
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASARENKLERIXISLEM"},{"prm":"DUZENLE"}]};
ghm.veri.push({"prm":nick});
ghm.veri.push({"prm":Mno});
ghm.veri.push({"prm":ikon});
ghm.veri.push({"prm":szaman});
ghm.veri.push({"prm":mname});
ws.send(jsy(ghm));
}
else
{
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASARENKLERIXISLEM"},{"prm":"EKLE"}]};
ghm.veri.push({"prm":nick});
ghm.veri.push({"prm":Mno});
ghm.veri.push({"prm":ikon});
ghm.veri.push({"prm":szaman});
ghm.veri.push({"prm":mname});
ws.send(jsy(ghm));
}
});
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function(){
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Silinecek Nick Se�in","Uyari",null);	
return;	
}
dialogonay(blist.kull+" kullan�c�n�n Masa ikon ve numara silinecek Emin misiniz?","Onay",function(){
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MASARENKLERIXISLEM"},{"prm":"SIL"}]};
ghm.veri.push({"prm":blist.kull});
ws.send(jsy(ghm));	
});
});
}
if(aid==9)
{
abaslik = "Nick Sustur Yard�m� - Nick Sustur ��lemleri";
asrc ="yardim/admin.nickonay.html";
bdiv = maindiv.find("#adminsusturislem");
bdiv.find("#sayinesne").html("Liste Adeti : <b>0</b>");	
bdiv.find("#sayinesne b").html("0");
bdiv.find("#susturlistesix").empty();
bdiv.find("#nicksusturara").val("");
bdiv.show();
dpicker(bdiv.find("#formsusturekle").find("#tarihsustur"));
timepicker(bdiv.find("#formsusturekle").find("#saasustur"));

bdiv.find("#listeyialbuton").off("click");
bdiv.find("#listeyialbuton").on("click",function(){
bdiv.find("#nicksusturara").val("");
bdiv.find("#formsusturekle").hide();		
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"LISTEAL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#suresizlerbuton").off("click");
bdiv.find("#suresizlerbuton").on("click",function(){
bdiv.find("#nicksusturara").val("");	
bdiv.find("#formsusturekle").hide();
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"LISTEALSRS"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#surelilerbuton").off("click");
bdiv.find("#surelilerbuton").on("click",function(){
bdiv.find("#formsusturekle").hide();
bdiv.find("#nicksusturara").val("");	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"LISTEALSRL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#yaklasanlarbuton").off("click");
bdiv.find("#yaklasanlarbuton").on("click",function(){
bdiv.find("#nicksusturara").val("");	
bdiv.find("#formsusturekle").hide();
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"LISTEALYK"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#nickarabuton").off("click");
bdiv.find("#nickarabuton").on("click",function(){
bdiv.find("#formsusturekle").hide();	
nick = bdiv.find("#nicksusturara").val();	
if(nick.trim()=="")
{
dialoguyari("Aranacak nick kutusunu doldurun","Uyari",null);
return;	
}
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"BUL"},{"prm":nick}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#formsusturekle").find("#gunhesapla").off("click");
bdiv.find("#formsusturekle").find("#gunhesapla").on("click",function(){
dialoginput("G�n Hesaplamas�","G�n�m�zden ka� g�n ilerisi :",function(V){
if(isNaN(V) || V<1 || V>365)
{
bdiv.find("#formsusturekle").find("#gunhesapla").trigger("click");
dialoguyari("Hesap edilecek g�n say�s�, 1 ila 365 g�n aras�nda olmal�d�r.","Uyari",null);
return;
}
var sty = new Date(); 
date = new Date();
sty.setDate(date.getDate()+strInt(V));
var dty = (sty.getTime()/1E3);
bdiv.find("#formsusturekle").find("#tarihsustur").val(btarihcevir(dty));
bdiv.find("#formsusturekle").find("#saasustur").val(bsaatcevir(dty+3600));	
bdiv.find("#formsusturekle").find("#tarihsustur").removeAttr("disabled");
bdiv.find("#formsusturekle").find("#saasustur").removeAttr("disabled");
bdiv.find("#formsusturekle").find("#suresiz").prop("checked",false);	
$("#DialogInput").find("#DlgInputStr").val("");
$("#modalInput").find("#DlgButonKapat").trigger("click");
});	
});
bdiv.find("#susturlistesix").off("change");
bdiv.find("#susturlistesix").on("change",function()
{
bdiv.find("#formsusturekle").show();
bdiv.find("#formsusturekle").find("#duzenlemodu").html("1");
blist = adminx[$(this).val()];
bdiv.find("#susturekleyen").val(blist.ekleyen);
bdiv.find("#susturekletarih").val(ntarihcevir(blist.tarih));
bdiv.find("#susturnick").val(blist.kull);
bdiv.find("#susturnick").attr("disabled","disabled");
bdiv.find("#sustursebep").val(blist.sebep);
bdiv.find("#ekleTarihDiv").removeClass("Gizli");	
bdiv.find("#ekleyenDiv").removeClass("Gizli");	
if(blist.bitis == 0)
{
bdiv.find("#formsusturekle").find("#saasustur").val("");
bdiv.find("#formsusturekle").find("#saasustur").attr("disabled","disabled");

bdiv.find("#formsusturekle").find("#tarihsustur").val("");
bdiv.find("#formsusturekle").find("#tarihsustur").attr("disabled","disabled");
bdiv.find("#formsusturekle").find("#suresiz").prop("checked",true);
}
else
{
bdiv.find("#formsusturekle").find("#saasustur").val(bsaatcevir(blist.bitis));
bdiv.find("#formsusturekle").find("#saasustur").removeAttr("disabled");
bdiv.find("#formsusturekle").find("#tarihsustur").val(btarihcevir(blist.bitis));
bdiv.find("#formsusturekle").find("#tarihsustur").removeAttr("disabled");
bdiv.find("#formsusturekle").find("#suresiz").prop("checked",false);
}

});
bdiv.find("#formsusturekle").find("#suresiz").off("change");
bdiv.find("#formsusturekle").find("#suresiz").on("change",function(){
if($(this).prop("checked"))
{
bdiv.find("#formsusturekle").find("#tarihsustur").val("");
bdiv.find("#formsusturekle").find("#saasustur").val("");
bdiv.find("#formsusturekle").find("#tarihsustur").attr("disabled","disabled");
bdiv.find("#formsusturekle").find("#saasustur").attr("disabled","disabled");
}
else
{
var dty = (new Date().getTime()/1E3);	
bdiv.find("#formsusturekle").find("#tarihsustur").val(btarihcevir(dty));	
bdiv.find("#formsusturekle").find("#saasustur").val(bsaatcevir(dty+3600));
bdiv.find("#formsusturekle").find("#tarihsustur").removeAttr("disabled");	
bdiv.find("#formsusturekle").find("#saasustur").removeAttr("disabled");
}
});
bdiv.find("#yenieklebuton").off("click");
bdiv.find("#yenieklebuton").on("click",function()
{
bdiv.find("#formsusturekle").show();
bdiv.find("#susturlistesix").prop("selectedIndex", -1);
bdiv.find("#formsusturekle").find("#duzenlemodu").html("0");
bdiv.find("#susturekleyen").val("");
bdiv.find("#susturekletarih").val("");
bdiv.find("#susturnick").val("");
bdiv.find("#susturnick").removeAttr("disabled");
bdiv.find("#sustursebep").val("");
bdiv.find("#ekleTarihDiv").addClass("Gizli");	
bdiv.find("#ekleyenDiv").addClass("Gizli");	
var s = (new Date().getTime()/1E3);
bdiv.find("#formsusturekle").find("#saasustur").val(bsaatcevir(s+3600));
bdiv.find("#formsusturekle").find("#saasustur").removeAttr("disabled");
bdiv.find("#formsusturekle").find("#tarihsustur").val(btarihcevir(s));
bdiv.find("#formsusturekle").find("#tarihsustur").removeAttr("disabled");
bdiv.find("#formsusturekle").find("#suresiz").prop("checked",false);
});
bdiv.find("#sustureklekaydetbuton").off("click");
bdiv.find("#sustureklekaydetbuton").on("click",function()
{
var nick = bdiv.find("#formsusturekle").find("#susturnick").val();
var S = bdiv.find("#formsusturekle").find("#sustursebep").val();	
var D = bdiv.find("#formsusturekle").find("#tarihsustur").val();
var T = bdiv.find("#formsusturekle").find("#saasustur").val();	
D1 = D.split(".");
D = D1[2]+"-"+D1[1]+"-"+D1[0]; 
var DT = D+" "+T;
var st = (new Date(DT).getTime()/1E3);
if(S=="")
{
dialoguyari("L�tfen Sebep belirtiniz","Hata",null);
return;
}
if(bdiv.find("#formsusturekle").find("#duzenlemodu").html()=="1")
{
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"DUZENLE"},{"prm":nick},{"prm":S},{"prm":st}]}));		
}
else
{
ws.send(jsy({ "proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"EKLE"},{"prm":nick},{"prm":S},{"prm":st}]}));	
}	
});
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Silinecek Nick Se�in","Uyari",null);	
return;	
}
dialogonay(blist.kull+" kullan�c�n�n susturu silinecek Emin misiniz?","Onay",function(){
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SUSTURXISLEM"},{"prm":"SIL"}]};
ghm.veri.push({"prm":blist.kull});
ws.send(jsy(ghm));		
});
});
}
if(aid==10)
{
abaslik = "Nick Ban Yard�m� - Ban ��lemleri";
asrc ="yardim/admin.ban.html";
bdiv = maindiv.find("#adminbanislem");
bdiv.find("#sayinesne").html("Liste Adeti : <b>0</b>");	
bdiv.find("#sayinesne b").html("0");
bdiv.find("#banlistesix").empty();
bdiv.find("#nickbanara").val("");
bdiv.find("#nickbanara").val("");
bdiv.find("#ipbanara").val("");
bdiv.find("#cihazbanara").val("");
bdiv.show();
dpicker(bdiv.find("#formbanekle").find("#tarihban"));
bdiv.find("#listele").off("click");
bdiv.find("#listele").on("click",function(){
bdiv.find("#nicksusturara").val("");
bdiv.find("#formsusturekle").hide();
bdiv.find("#nickbanara").val("");
bdiv.find("#ipbanara").val("");
bdiv.find("#cihazbanara").val("");	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"BANISLEM"},{"prm":"LISTEAL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#nickbanbuton").off("click");
bdiv.find("#nickbanbuton").on("click",function(){
bdiv.find("#nicksusturara").val("");
bdiv.find("#formsusturekle").hide();
bdiv.find("#nickbanara").val("");
bdiv.find("#ipbanara").val("");
bdiv.find("#cihazbanara").val("");		
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"BANISLEM"},{"prm":"NICKLISTE"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#ipbanbuton").off("click");
bdiv.find("#ipbanbuton").on("click",function(){
bdiv.find("#nicksusturara").val("");
bdiv.find("#formsusturekle").hide();
bdiv.find("#nickbanara").val("");
bdiv.find("#ipbanara").val("");
bdiv.find("#cihazbanara").val("");	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"BANISLEM"},{"prm":"IPLISTE"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#cihazbanbuton").off("click");
bdiv.find("#cihazbanbuton").on("click",function(){
bdiv.find("#nicksusturara").val("");
bdiv.find("#formsusturekle").hide();
bdiv.find("#nickbanara").val("");
bdiv.find("#ipbanara").val("");
bdiv.find("#cihazbanara").val("");		
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"BANISLEM"},{"prm":"CIHAZLISTE"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#banlistesix").off("change");
bdiv.find("#banlistesix").on("change",function(){
bdiv.find("#formbanekle").show();
bdiv.find("#ekleTarihDiv").removeClass("Gizli");
bdiv.find("#ekleyenDiv").removeClass("Gizli");
blist = adminx[$(this).val()];
bdiv.find("#duzenlemodu").html("1");	
bdiv.find("#banekleyen").val(blist.ekleyen);
bdiv.find("#banekletarih").val(ntarihcevir(blist.tarih));
bdiv.find("#bannick").val(blist.kull);
bdiv.find("#banip").val(blist.ip);
bdiv.find("#bancihaz").val(blist.cihaz);
bdiv.find("#bansebep").val(blist.sebep);
if(blist.bitis == 0)
{
bdiv.find("#formbanekle").find("#tarihban").val("");
bdiv.find("#formbanekle").find("#tarihban").attr("disabled","disabled");
bdiv.find("#formbanekle").find("#suresiz").prop("checked",true);
}
else
{
bdiv.find("#formbanekle").find("#tarihban").val(btarihcevir(blist.bitis));
bdiv.find("#formbanekle").find("#tarihban").removeAttr("disabled");
bdiv.find("#formbanekle").find("#suresiz").prop("checked",false);
}	
});
bdiv.find("#formbanekle").find("#gunhesapla").off("click");
bdiv.find("#formbanekle").find("#gunhesapla").on("click",function(){
dialoginput("G�n Hesaplamas�","G�n�m�zden ka� g�n ilerisi :",function(V){
if(isNaN(V) || V<1 || V>365)
{
bdiv.find("#formbanekle").find("#gunhesapla").trigger("click");
dialoguyari("Hesap edilecek g�n say�s�, 1 ila 365 g�n aras�nda olmal�d�r.","Uyari",null);
return;
}
var sty = new Date(); 
date = new Date();
sty.setDate(date.getDate()+parseInt(V));
var dty = (sty.getTime()/1E3);
bdiv.find("#formbanekle").find("#tarihban").val(btarihcevir(dty));	
bdiv.find("#formbanekle").find("#tarihban").removeAttr("disabled");
bdiv.find("#formbanekle").find("#suresiz").prop("checked",false);	
$("#modalInput").find("#DlgInputStr").val("");
$("#modalInput").find("#DlgButonKapat").trigger("click");
});	
});
bdiv.find("#formbanekle").find("#suresiz").off("change");
bdiv.find("#formbanekle").find("#suresiz").on("change",function(){
if($(this).prop("checked"))
{
bdiv.find("#formbanekle").find("#tarihban").val("");
bdiv.find("#formbanekle").find("#tarihban").attr("disabled","disabled");
}
else
{
var dty = (new Date().getTime()/1E3);	
bdiv.find("#formbanekle").find("#tarihban").val(btarihcevir(dty));	
bdiv.find("#formbanekle").find("#tarihban").removeAttr("disabled");	
}
});
bdiv.find("#formbanekle").find("#baneklekaydetbuton").off("click");
bdiv.find("#formbanekle").find("#baneklekaydetbuton").on("click",function(){
var nick = bdiv.find("#formbanekle").find("#bannick").val();
var ip = bdiv.find("#formbanekle").find("#banip").val();
var cihaz = bdiv.find("#formbanekle").find("#bancihaz").val();
if(cihaz.trim()=="" && ip.trim()=="" && nick.trim()=="")
{
dialoguyari("Nick IP Cihaz en az biri olmal�","Hata",null);	
return;	
}
var sebep = bdiv.find("#formbanekle").find("#bansebep").val();
if(sebep.trim()=="")
{
dialoguyari("Ban sebebi girin","Hata",null);	
return;	
}
var szaman = bdiv.find("#formbanekle").find("#tarihban").val();
if(bdiv.find("#formbanekle").find("#suresiz").prop("checked") == true || szaman == "" || szaman == null)
{	
szaman="0";
}
else
{
var myDate = szaman;
myDate = myDate.split(".");
szaman = (new Date( myDate[2], myDate[1] - 1, myDate[0]).getTime()/1E3);
}
if(bdiv.find("#duzenlemodu").html()=="1")
{
if("undefined" === typeof blist && null == blist)return;
sonkmt = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"BANISLEM"},{"prm":"DUZENLE"},{"prm":nick},{"prm":ip},{"prm":cihaz},{"prm":sebep},{"prm":szaman},{"prm":blist.id}]};
ws.send(jsy(sonkmt));
}
else
{
sonkmt = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"BANISLEM"},{"prm":"EKLE"},{"prm":nick},{"prm":ip},{"prm":cihaz},{"prm":sebep},{"prm":szaman}]};
ws.send(jsy(sonkmt));
}	
});
bdiv.find("#yenieklebuton").off("click");
bdiv.find("#yenieklebuton").on("click",function(){
bdiv.find("#formbanekle").show();
bdiv.find("#ekleTarihDiv").addClass("Gizli");
bdiv.find("#ekleyenDiv").addClass("Gizli");
bdiv.find("#banlistesix").prop("selectedIndex", -1);
bdiv.find("#duzenlemodu").html("0");	
bdiv.find("#bannick").val("");
bdiv.find("#banip").val("");
bdiv.find("#bancihaz").val("");
bdiv.find("#bansebep").val("");
var s = (new Date().getTime()/1E3)
bdiv.find("#formbanekle").find("#tarihban").val(btarihcevir(s+864E3));
bdiv.find("#formbanekle").find("#tarihban").removeAttr("disabled");
bdiv.find("#formbanekle").find("#suresiz").prop("checked",false);
});
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function(){
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Silinecek Ban Se�in","Uyari",null);	
return;	
}
dialogonay(blist.id+" Nolu ban silinecek Emin misiniz?","Onay",function(){
var ghm = {"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"BANISLEM"},{"prm":"SIL"}]};
ghm.veri.push({"prm":blist.id});
ws.send(jsy(ghm));		
});	
});
bdiv.find("#getirbuton").off("click");
bdiv.find("#getirbuton").on("click",function(){
nick = bdiv.find("#nickbanara").val();
ip = bdiv.find("#ipbanara").val();
cihaz = bdiv.find("#cihazbanara").val();
if(cihaz.trim()=="" && ip.trim()=="" && nick.trim()=="")
{
dialoguyari("Nick IP Cihaz en az biri olmal�","Hata",null);	
return;	
}
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"BANISLEM"},{"prm":"BUL"},{"prm":nick},{"prm":ip},{"prm":cihaz}]};
ws.send(jsy(sonkomut));
});	
}
if(aid==11)
{
abaslik = "OtoGlobal Yard�m� - Otoglobal ��lemleri";
asrc = "yardim/admin.ban.html";
bdiv = maindiv.find("#otoglobalislem");
bdiv.find("#formotoglobalekle").hide();
bdiv.find("#otogloballistesix").empty();
bdiv.find("#sayinesne").html("Liste Adeti : <b>0</b>");	
bdiv.find("#sayinesne b").html("0");
timepicker(bdiv.find("#formotoglobalekle").find("#saaotoglobal"));
bdiv.show();
bdiv.find("#listeyialbuton").off("click");
bdiv.find("#listeyialbuton").on("click",function(){
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"OTOGLOBALISLEM"},{"prm":"LISTEAL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#otogloballistesix").off("change");
bdiv.find("#otogloballistesix").on("change",function(){
blist = adminx[$(this).val()];	
bdiv.find("#ekleyenDiv").removeClass("Gizli");		
bdiv.find("#formotoglobalekle").show();
bdiv.find("#duzenlemodu").html("1");
bdiv.find("#otoglobalekleyen").val(blist.ekleyen);
bdiv.find("#otoglobalextstr").val(blist.extstr);
var Tm = blist.saatbs;
if(Tm<10)Tm = "0"+Tm;
var St = blist.dakikabs;
if(St<10)St = "0"+St;
var Tm = Tm+":"+St;
bdiv.find("#saaotoglobal").val(Tm);
for(eo=0;eo<7;eo++)
{
if(blist["g"+eo]==1)
{
bdiv.find("#etkgun"+eo).prop("checked",true);	
}	
else
{
bdiv.find("#etkgun"+eo).prop("checked",false);		
}	
}
});
bdiv.find("#otoglobaleklekaydetbuton").off("click");
bdiv.find("#otoglobaleklekaydetbuton").on("click",function(){
if(bdiv.find("#duzenlemodu").html()=="1")
{	
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"OTOGLOBALISLEM"},{"prm":"DUZENLE"}]};
}
else
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"OTOGLOBALISLEM"},{"prm":"EKLE"}]};
}
if("undefined" === typeof blist || null === blist)
{
snkomut.veri.push({"prm":"0"});
}
else
{
snkomut.veri.push({"prm":blist.id});	
}	
var msa = bdiv.find("#otoglobalextstr").val();
if(msa == "")
{
dialoguyari("Bir Mesaj girin","Uyari",null);	
return;	
}
snkomut.veri.push({"prm":"0"});	
snkomut.veri.push({"prm":"0"});	
snkomut.veri.push({"prm":"0"});	
snkomut.veri.push({"prm":msa});	
var saat = bdiv.find("#saaotoglobal").val();
if(saat=="" || saat.indexOf(":")<0)
{
dialoguyari("Ge�erli bir saat girin","Uyari",null);	
return;		
}
var sta = saat.split(":")[0];
var dka = saat.split(":")[1];
snkomut.veri.push({"prm":sta});	
snkomut.veri.push({"prm":dka});	
for(eo=0;eo<7;eo++)
{
if(bdiv.find("#etkgun"+eo).prop("checked")==true)
{
snkomut.veri.push({"prm":"1"});		
}	
else
{
snkomut.veri.push({"prm":"0"});		
}	
}
snkomut.veri.push({"prm":"0"});
ws.send(jsy(snkomut));
});
bdiv.find("#yenieklebuton").off("click");
bdiv.find("#yenieklebuton").on("click",function(){
bdiv.find("#ekleyenDiv").addClass("Gizli");		
bdiv.find("#formotoglobalekle").show();
bdiv.find("#otogloballistesix").prop("selectedIndex", -1);
blist=null;
bdiv.find("#duzenlemodu").html("0");
bdiv.find("#otoglobalekleyen").val("");
bdiv.find("#otoglobalextstr").val("");
bdiv.find("#saaotoglobal").val("");
for(eo=0;eo<7;eo++)
{
bdiv.find("#etkgun"+eo).prop("checked",true);	
}
});
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function(){
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Silinecek Global Se�in","Uyari",null);	
return;	
}
dialogonay("Se�ili OtoGlobal silinecek Emin misiniz?","Onay",function(){
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"OTOGLOBALISLEM"},{"prm":"SIL"},{"prm":blist.id}]};	
ws.send(jsy(snkomut));	
});
});
}
if(aid==13)
{
abaslik = "Spam Yard�m� - Spam ��lemleri";
asrc ="yardim/admin.ban.html";
bdiv = maindiv.find("#adminspamislem");
bdiv.find("#spamtest").html("");
bdiv.find("#spamlistesix").empty();
bdiv.find("#formspamekle").hide();
bdiv.find("#sayinesne").html("Liste Adeti : <b>0</b>");	
bdiv.find("#sayinesne b").html("0");
bdiv.show();
bdiv.find("#listeyialbuton").off("click");
bdiv.find("#listeyialbuton").on("click",function()
{
bdiv.find("#spamtest").val("");	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SPAMISLEM"},{"prm":"LISTEAL"}]};
ws.send(jsy(sonkomut));		
});
bdiv.find("#spamlistesix").off("change");
bdiv.find("#spamlistesix").on("change",function()
{
bdiv.find("#formspamekle").show();
blist = adminx[$(this).val()];
bdiv.find("#duzenlemodu").val("1")
bdiv.find("#spmekleyen").val(blist.ekleyen);
bdiv.find("#spamekletarih").val(ntarihcevir(blist.tarih));
bdiv.find("#spamkalip").val(blist.maske);
bdiv.find("#spamkalip").attr("disabled","disabled");
bdiv.find("#spamsebep").val(blist.sebep);
bdiv.find("#ekleyenDiv").removeClass("Gizli");
bdiv.find("#ekleTarihDiv").removeClass("Gizli");
blist.lobi=="1" ? bdiv.find("#lobiaktif").prop("checked",true) : bdiv.find("#lobiaktif").prop("checked",false);
blist.ozel=="1" ? bdiv.find("#ozelaktif").prop("checked",true) : bdiv.find("#ozelaktif").prop("checked",false);
blist.masa=="1" ? bdiv.find("#masaaktif").prop("checked",true) : bdiv.find("#masaaktif").prop("checked",false);
blist.killat=="1" ? bdiv.find("#killat").prop("checked",true) : bdiv.find("#killat").prop("checked",false);
blist.uyar=="1" ? bdiv.find("#uyarigoster").prop("checked",true) : bdiv.find("#uyarigoster").prop("checked",false);
blist.blockla=="1" ? bdiv.find("#engelle").prop("checked",true) : bdiv.find("#engelle").prop("checked",false);
blist.banla=="1" ? bdiv.find("#banla").prop("checked",true) : bdiv.find("#banla").prop("checked",false);
blist.banip=="1" ? bdiv.find("#banip").prop("checked",true) : bdiv.find("#banip").prop("checked",false);
});
bdiv.find("#yenieklebuton").off("click");
bdiv.find("#yenieklebuton").on("click",function()
{
bdiv.find("#formspamekle").show();
blist = null;
bdiv.find("#spamlistesix").prop("selectedIndex", -1);
bdiv.find("#duzenlemodu").val("0")
bdiv.find("#spmekleyen").val("");
bdiv.find("#spamekletarih").val("");
bdiv.find("#spamkalip").val("");
bdiv.find("#spamkalip").removeAttr("disabled");
bdiv.find("#spamsebep").val("");
bdiv.find("#ekleyenDiv").addClass("Gizli");
bdiv.find("#ekleTarihDiv").addClass("Gizli");
bdiv.find("#lobiaktif").prop("checked",true);
bdiv.find("#ozelaktif").prop("checked",true);
bdiv.find("#masaaktif").prop("checked",true);
bdiv.find("#killat").prop("checked",false);
bdiv.find("#uyarigoster").prop("checked",false);
bdiv.find("#engelle").prop("checked",false);
bdiv.find("#banla").prop("checked",false);
bdiv.find("#banip").prop("checked",false);
bdiv.find("#spamtest").val("");
});
bdiv.find("#spameklekaydetbuton").off("click");
bdiv.find("#spameklekaydetbuton").on("click",function()
{
true == bdiv.find("#lobiaktif").prop("checked") ? lobi=1 : lobi = 0;
true == bdiv.find("#ozelaktif").prop("checked") ? ozel=1 : ozel = 0;
true == bdiv.find("#masaaktif").prop("checked") ? masa=1 : masa = 0;
true == bdiv.find("#killat").prop("checked") ? kill=1 : kill = 0;
true == bdiv.find("#uyarigoster").prop("checked") ? uyari=1 : uyari = 0;
true == bdiv.find("#engelle").prop("checked") ? engelle=1 : engelle = 0;
true == bdiv.find("#banla").prop("checked") ? banla=1 : banla = 0;
true == bdiv.find("#banlaip").prop("checked") ? banlaip=1 : banlaip = 0;
spamtext = bdiv.find("#spamkalip").val();
sebep = bdiv.find("#spamsebep").val();
if(spamtext.trim()=="")
{
dialoguyari("Spam kal�b� bo� olamaz","Hata",null);	
return;	
}
if(sebep.trim()=="")
{
dialoguyari("Bir sebep girin","Hata",null);	
return;	
}

if(bdiv.find("#duzenlemodu").val()=="1")
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SPAMISLEM"},{"prm":"DUZENLE"},{"prm":spamtext},{"prm":sebep},{"prm":lobi},{"prm":ozel},{"prm":masa},{"prm":kill},{"prm":uyari},{"prm":engelle},{"prm":banla},{"prm":banlaip}]};
}
else
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SPAMISLEM"},{"prm":"EKLE"},{"prm":spamtext},{"prm":sebep},{"prm":lobi},{"prm":ozel},{"prm":masa},{"prm":kill},{"prm":uyari},{"prm":engelle},{"prm":banla},{"prm":banlaip}]};
}
ws.send(jsy(snkomut));		
});
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Silinecek Spam Se�in","Uyari",null);	
return;	
}
dialogonay("Se�ili Spam silinecek Emin misiniz?","Onay",function(){
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SPAMISLEM"},{"prm":"SIL"},{"prm":blist.maske}]};	
ws.send(jsy(snkomut));	
});
});
bdiv.find("#spamtestbuton").off("click");
bdiv.find("#spamtestbuton").on("click",function()
{
var t = bdiv.find("#spamtest").val();
if(t.trim() == "")
{
dialoguyari("Test edilecek Spam Kelime/C�mle girin","Uyari",null);	
return;	
}
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SPAMISLEM"},{"prm":"TEST"},{"prm":t}]};
ws.send(jsy(sonkomut));	
});
}
if(aid==14)
{
abaslik = "Forbid Yard�m� - Forbid ��lemleri";
asrc = "yardim/admin.ban.html";
bdiv = maindiv.find("#adminforbidislem");
bdiv.find("#forbidtest").html("");
bdiv.find("#forbidlistesix").empty();
bdiv.find("#formforbidekle").hide();
bdiv.find("#sayinesne").html("Liste Adeti : <b>0</b>");	
bdiv.find("#sayinesne b").html("0");
bdiv.show();
bdiv.find("#listeyialbuton").off("click");
bdiv.find("#listeyialbuton").on("click",function()
{
bdiv.find("#forbidtest").val("");	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"FORBIDISLEM"},{"prm":"LISTEAL"}]};
ws.send(jsy(sonkomut));		
});
bdiv.find("#forbidtestbuton").off("click");
bdiv.find("#forbidtestbuton").on("click",function()
{
var t = bdiv.find("#forbidtest").val();
if(t.trim() == "")
{
dialoguyari("Test edilecek Forbid Kelime girin","Uyari",null);	
return;	
}
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"FORBIDISLEM"},{"prm":"TEST"},{"prm":t}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#forbidlistesix").off("change");
bdiv.find("#forbidlistesix").on("change",function()
{
bdiv.find("#formforbidekle").show();
blist = adminx[$(this).val()];
bdiv.find("#duzenlemodu").val("1")
bdiv.find("#forbidekleyen").val(blist.ekleyen);
bdiv.find("#forbidekletarih").val(ntarihcevir(blist.tarih));
bdiv.find("#forbidkalip").val(blist.maske);
bdiv.find("#forbidkalip").attr("disabled","disabled");
bdiv.find("#forbidsebep").val(blist.sebep);
bdiv.find("#ekleyenDiv").removeClass("Gizli");
bdiv.find("#ekleTarihDiv").removeClass("Gizli");
});
bdiv.find("#yenieklebuton").off("click");
bdiv.find("#yenieklebuton").on("click",function()
{
bdiv.find("#formforbidekle").show();
blist = null;
bdiv.find("#forbidlistesix").prop("selectedIndex", -1);
bdiv.find("#duzenlemodu").val("0")
bdiv.find("#forbidekleyen").val("");
bdiv.find("#forbidekletarih").val("");
bdiv.find("#forbidkalip").val("");
bdiv.find("#forbidkalip").removeAttr("disabled");
bdiv.find("#forbidsebep").val("");
bdiv.find("#ekleyenDiv").addClass("Gizli");
bdiv.find("#ekleTarihDiv").addClass("Gizli");
bdiv.find("#forbidtest").val("");
});
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Silinecek Forbid Se�in","Uyari",null);	
return;	
}
dialogonay("Se�ili Forbid silinecek Emin misiniz?","Onay",function(){
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"FORBIDISLEM"},{"prm":"SIL"},{"prm":blist.maske}]};	
ws.send(jsy(snkomut));	
});
});
bdiv.find("#forbideklekaydetbuton").off("click");
bdiv.find("#forbideklekaydetbuton").on("click",function()
{
spamtext = bdiv.find("#forbidkalip").val();
sebep = bdiv.find("#forbidsebep").val();
if(spamtext.trim()=="")
{
dialoguyari("Forbid kal�b� bo� olamaz","Hata",null);	
return;	
}
if(sebep.trim()=="")
{
dialoguyari("Bir sebep girin","Hata",null);	
return;	
}
if(bdiv.find("#duzenlemodu").val()=="1")
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"FORBIDISLEM"},{"prm":"DUZENLE"},{"prm":spamtext},{"prm":sebep}]};
}
else
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"FORBIDISLEM"},{"prm":"EKLE"},{"prm":spamtext},{"prm":sebep}]};
}
ws.send(jsy(snkomut));		
});
}
if(aid==15)
{
abaslik = "Mail Yasaklama Yard�m� - Mail Yasaklama ��lemleri";
asrc = "yardim/admin.ban.html";
bdiv = maindiv.find("#mailyskislem");
bdiv.find("#mailysktest").html("");
bdiv.find("#maillistesix").empty();
bdiv.find("#formmailekle").hide();
bdiv.find("#sayinesne").html("Liste Adeti : <b>0</b>");	
bdiv.find("#sayinesne b").html("0");
bdiv.show();
bdiv.find("#listeyialbuton").off("click");
bdiv.find("#listeyialbuton").on("click",function()
{
bdiv.find("#mailysktest").val("");	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MAILYSKISLEM"},{"prm":"LISTEAL"}]};
ws.send(jsy(sonkomut));		
});
bdiv.find("#mailysktestbuton").off("click");
bdiv.find("#mailysktestbuton").on("click",function()
{
var t = bdiv.find("#mailysktest").val();
if(t.trim() == "")
{
dialoguyari("Test edilecek Kelime girin","Uyari",null);	
return;	
}
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MAILYSKISLEM"},{"prm":"TEST"},{"prm":t}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#maillistesix").off("change");
bdiv.find("#maillistesix").on("change",function()
{
bdiv.find("#formmailekle").show();
blist = adminx[$(this).val()];
bdiv.find("#duzenlemodu").val("1")
bdiv.find("#mailyskekleyen").val(blist.ekleyen);
bdiv.find("#mailyskekletarih").val(ntarihcevir(blist.tarih));
bdiv.find("#mailkalip").val(blist.maske);
bdiv.find("#mailkalip").attr("disabled","disabled");
bdiv.find("#mailsebep").val(blist.sebep);
bdiv.find("#ekleyenDiv").removeClass("Gizli");
bdiv.find("#ekleTarihDiv").removeClass("Gizli");
});
bdiv.find("#yenieklebuton").off("click");
bdiv.find("#yenieklebuton").on("click",function()
{
bdiv.find("#formmailekle").show();
blist = null;
bdiv.find("#maillistesix").prop("selectedIndex", -1);
bdiv.find("#duzenlemodu").val("0")
bdiv.find("#mailyskekleyen").val("");
bdiv.find("#mailyskekletarih").val("");
bdiv.find("#mailkalip").val("");
bdiv.find("#mailkalip").removeAttr("disabled");
bdiv.find("#mailsebep").val("");
bdiv.find("#ekleyenDiv").addClass("Gizli");
bdiv.find("#ekleTarihDiv").addClass("Gizli");
bdiv.find("#mailysktest").val("");
});
bdiv.find("#silbuton").off("click");
bdiv.find("#silbuton").on("click",function()
{
if("undefined" === typeof blist || null === blist)
{
dialoguyari("Silinecek Mail Se�in","Uyari",null);	
return;	
}
dialogonay("Se�ili Mail Yasa�� silinecek Emin misiniz?","Onay",function(){
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MAILYSKISLEM"},{"prm":"SIL"},{"prm":blist.maske}]};	
ws.send(jsy(snkomut));	
});
});
bdiv.find("#maileklekaydetbuton").off("click");
bdiv.find("#maileklekaydetbuton").on("click",function()
{
spamtext = bdiv.find("#mailkalip").val();
sebep = bdiv.find("#mailsebep").val();
if(spamtext.trim()=="")
{
dialoguyari("Mail kal�b� bo� olamaz","Hata",null);	
return;	
}
if(sebep.trim()=="")
{
dialoguyari("Bir sebep girin","Hata",null);	
return;	
}
if(bdiv.find("#duzenlemodu").val()=="1")
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MAILYSKISLEM"},{"prm":"DUZENLE"},{"prm":spamtext},{"prm":sebep}]};
}
else
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"MAILYSKISLEM"},{"prm":"EKLE"},{"prm":spamtext},{"prm":sebep}]};
}
ws.send(jsy(snkomut));		
});
}
if(aid==16)
{
abaslik = "Flood Yard�m� - Flood ��lemleri";
asrc = "yardim/admin.ban.html";
bdiv = maindiv.find("#adminfldislem");
bdiv.show();
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"FLOODAYAR"},{"prm":"BILGIAL"}]};
ws.send(jsy(sonkomut));	
bdiv.find("#kaydetbuton").off("click");
bdiv.find("#kaydetbuton").on("click",function()
{
blg = bdiv.find("input");
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"FLOODAYAR"},{"prm":"BILGIGUNCELLE"}]};
for(it = 0; it<blg.length; it++)
{
snkomut.veri.push({"prm":$(blg[it]).val()});
}
ws.send(jsy(snkomut));
});
}
if(aid==17)
{
abaslik = "Ismarlama Yard�m� - Ismarlama ��lemleri";
asrc = "yardim/admin.ban.html";
bdiv = maindiv.find("#adminismrlislem");
bdiv.show();
bdiv.find("#listeyialbuton").off("click");
bdiv.find("#listeyialbuton").on("click",function()
{
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ISMARLAAYAR"},{"prm":"BILGIAL"}]};
ws.send(jsy(sonkomut));	
});
bdiv.find("#ismarlalistesix").off("change");
bdiv.find("#ismarlalistesix").on("change",function()
{
bdiv.find("#formismarladuzenle").show();
blist = strInt($(this).val())+1;
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ISMARLAAYAR"},{"prm":"BILGITEKIL"},{"prm":strC(blist)}]};
ws.send(jsy(snkomut));	
var bis = window.AyarIsmarlaListe[$(this).val()][1];
bdiv.find("#ismarlaisim").val(bis+" ("+blist+")");
});
bdiv.find("#ismarlakaydetbuton").off("click");
bdiv.find("#ismarlakaydetbuton").on("click",function()
{
var ind = bdiv.find("#ismarlalistesix").val();
var l = $("#ismarlalp").val();
var ln = $("#ismarlalnp").val();
var m = $("#ismarlamp").val();
var mn = $("#ismarlamnp").val();
var o = $("#ismarlaop").val();
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ISMARLAAYAR"},{"prm":"BILGIGUNCELLE"},{"prm":strC(ind)},{"prm":strC(l)},{"prm":strC(ln)},{"prm":strC(m)},{"prm":strC(mn)},{"prm":strC(o)}]};
ws.send(jsy(snkomut));	
});
}
if(aid==18101 && window.Mtr101){abaslik="101 Ayarlar\u0131";asrc="yardim/admin.ban.html";window.Mtr101.adminOpen(maindiv);}
if(aid==18102 && window.MtrPisti){abaslik="Pi\u015fti Ayarlar\u0131";asrc="yardim/admin.ban.html";window.MtrPisti.adminOpen(maindiv);}
if(aid==18103 && window.MtrTavla){abaslik="Tavla Ayarlar\u0131";asrc="yardim/admin.ban.html";window.MtrTavla.adminOpen(maindiv);}
if(aid==18)
{
abaslik = "Okey Yard�m� - Okey Ayarlar�";
asrc = "yardim/admin.ban.html";
bdiv = maindiv.find("#adminokyislem");
bdiv.show();	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"OKEYAYAR"},{"prm":"BILGIAL"}]};
ws.send(jsy(sonkomut));	
bdiv.find("#kaydetbuton").off("click");
bdiv.find("#kaydetbuton").on("click",function()
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"OKEYAYAR"},{"prm":"BILGIGUNCELLE"}]};	
var normalHiz = Number(bdiv.find("#tasatimsure").val()), hizliHiz = Number(bdiv.find("#tasatimsure_fast").val()), yavasHiz = Number(bdiv.find("#tasatimsure_slow").val());
if (![normalHiz,hizliHiz,yavasHiz].every(function(v){return Number.isInteger(v)&&v>=1&&v<=180;}) || !(hizliHiz<normalHiz&&normalHiz<yavasHiz)) {dialoguyari("H\xfdzl\xfd < Normal < Yava\xfe olmal\xfd. S\xfcreler 1-180 saniye aras\xfdnda tam say\xfd olmal\xfd.","Uyar\xfd",null);return;}
blg = bdiv.find("input,select").not("#tasatimsure_fast,#tasatimsure_slow");
for(it = 0; it<blg.length; it++)
{
snkomut.veri.push({"prm":$(blg[it]).val()});
}
snkomut.veri.push({"prm":hizliHiz},{"prm":yavasHiz});
ws.send(jsy(snkomut));	
});
}
if(aid==180)
{
abaslik = "Batak Yard�m� - Batak Ayarlar�";
asrc = "yardim/batak.ayar.html";
bdiv = maindiv.find("#adminbtkislem");
bdiv.show();	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"BATAKAYAR"},{"prm":"BILGIAL"}]};
ws.send(jsy(sonkomut));	
bdiv.find("#kaydetbuton").off("click");
bdiv.find("#kaydetbuton").on("click",function()
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"BATAKAYAR"},{"prm":"BILGIGUNCELLE"}]};	
var normalHiz = Number(bdiv.find("#kartatimsure").val()), hizliHiz = Number(bdiv.find("#kartatimsure_fast").val()), yavasHiz = Number(bdiv.find("#kartatimsure_slow").val());
if (![normalHiz,hizliHiz,yavasHiz].every(function(v){return Number.isInteger(v)&&v>=1&&v<=180;}) || !(hizliHiz<normalHiz&&normalHiz<yavasHiz)) {dialoguyari("H\xfdzl\xfd < Normal < Yava\xfe olmal\xfd. S\xfcreler 1-180 saniye aras\xfdnda tam say\xfd olmal\xfd.","Uyar\xfd",null);return;}
blg = bdiv.find("input,select").not("#kartatimsure_fast,#kartatimsure_slow");
for(it = 0; it<blg.length; it++)
{
snkomut.veri.push({"prm":$(blg[it]).val()});
}
snkomut.veri.push({"prm":hizliHiz},{"prm":yavasHiz});
ws.send(jsy(snkomut));	
});
}

if(aid==19)
{
abaslik = "Okey Yard�m� - Okey Ayarlar�";
asrc = "yardim/admin.ban.html";
bdiv = maindiv.find("#adminoynislem");
bdiv.show();	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"OYUNAYAR"},{"prm":"BILGIAL"}]};
ws.send(jsy(sonkomut));	
bdiv.find("#kaydetbuton").off("click");
bdiv.find("#kaydetbuton").on("click",function()
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"OYUNAYAR"},{"prm":"BILGIGUNCELLE"}]};	
blg = bdiv.find("input,select");
for(it = 0; it<blg.length; it++)
{
snkomut.veri.push({"prm":$(blg[it]).val()});
}
ws.send(jsy(snkomut));	
});
}
if(aid==20)
{
abaslik = "Okey Yard�m� - Okey Ayarlar�";
asrc = "yardim/admin.ban.html";
bdiv = maindiv.find("#adminsrvislem");
bdiv.show();
bdiv.find("#gvnkrktrrnk").wheelColorPicker();	
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SERVERAYAR"},{"prm":"BILGIAL"}]};
ws.send(jsy(sonkomut));	
bdiv.find("#gvnkrktrrnk").off("change");
bdiv.find("#gvnkrktrrnk").on("change",function()
{
$("#adminsrvislem").find("#gvnkrktrrnkx").css("background","#"+$(this).val());
});
bdiv.find("#kaydetbuton").off("click");
bdiv.find("#kaydetbuton").on("click",function()
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SERVERAYAR"},{"prm":"BILGIGUNCELLE"}]};	
blg = bdiv.find("input,select");
for(it = 0; it<blg.length; it++)
{
snkomut.veri.push({"prm":$(blg[it]).val()});
}
ws.send(jsy(snkomut));	
});
}
if(aid==21)
{
abaslik = "Okey Yard�m� - Okey Ayarlar�";
asrc = "yardim/admin.ban.html";
bdiv = maindiv.find("#odaayar");
bdiv.show();
bdiv.find("#ayarodalogo").empty();
bdiv.find("#ayarodalogo").append("<option value='0'>Kapal�</option>");
var odlog = window.AyarOdaLogoListe;
for(ilo=0;ilo<odlog.length;ilo++)
{
var ilov = (ilo+1);	
bdiv.find("#ayarodalogo").append("<option value='"+ilov+"'>"+odlog[ilo][0]+"</option>");	
}
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ODAAYAR"},{"prm":"BILGIAL"}]};
ws.send(jsy(sonkomut));	
bdiv.find("#kaydetbuton").off("click");
bdiv.find("#kaydetbuton").on("click",function()
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"ODAAYAR"},{"prm":"BILGIGUNCELLE"}]};	
blg = bdiv.find("input,select");
for(it = 0; it<blg.length; it++)
{
snkomut.veri.push({"prm":$(blg[it]).val()});
}
ws.send(jsy(snkomut));	
});
}
if(aid==22)
{
abaslik = "Okey Yard�m� - Okey Ayarlar�";
asrc = "yardim/admin.ban.html";
bdiv = maindiv.find("#smtpislem");
bdiv.show();
sonkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SMTPAYAR"},{"prm":"BILGIAL"}]};
ws.send(jsy(sonkomut));	
bdiv.find("#kaydetbuton").off("click");
bdiv.find("#kaydetbuton").on("click",function()
{
snkomut = 	{"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SMTPAYAR"},{"prm":"BILGIGUNCELLE"}]};	
blg = bdiv.find("input,select");
for(it = 0; it<blg.length; it++)
{
snkomut.veri.push({"prm":$(blg[it]).val()});
}
ws.send(jsy(snkomut));	
});
}
if(aid==23)
{
abaslik = "Okey Yard�m� - Okey Ayarlar�";
asrc = "yardim/admin.ban.html";
bdiv = maindiv.find("#admindigerislem");
bdiv.show();
bdiv.find("#grehashdbbuton").off("click");
bdiv.find("#grehashdbbuton").on("click",function(){
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"REHASHDB"},{"prm":"oyun"}]}))
});
bdiv.find("#grehashoyunbuton").off("click");
bdiv.find("#grehashoyunbuton").on("click",function(){
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"REHASHOYUN"},{"prm":"oyun"}]}))
});
bdiv.find("#clonetarabuton").off("click");
bdiv.find("#clonetarabuton").on("click",function(){
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"CLONETARA"},{"prm":"oyun"}]}))
});
bdiv.find("#knicksayi").off("click");
bdiv.find("#knicksayi").on("click",function(){
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"KAYITNICKSAYISI"},{"prm":"oyun"}]}))
});
bdiv.find("#logutemizle").off("click");
bdiv.find("#logutemizle").on("click",function(){
$("#admindigerislem").find("#ciktitxt").empty();
});
bdiv.find("#toppuan").off("click");
bdiv.find("#toppuan").on("click",function(){
dialoginput("Online Herkese Puan G�nder","Ka� Puan",function(Js){
if(Js=="")
{
var rutext = "Puan Girmediniz.";
dialoguyari(rutext, "Hata",null);
return false;	
}
if(isNaN(Js))
{
var rutext = "Puan Giri�i Say� Olmal�";
dialoguyari(rutext, "Hata",null);
return false;	
}
if(Js<strInt(1E4))
{
var rutext = "Puan en az 10000 olmal�";
dialoguyari(rutext, "Hata",null);
return false	
}
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"ONLINEPUAN"},{"prm":Js}]}));	
$("#modalInput").find("#DlgButonKapat").trigger("click");
})
});
}
if(aid==24)
{
abaslik = "Okey Yard�m� - Okey Ayarlar�";
asrc = "yardim/admin.ban.html";
bdiv = maindiv.find("#adminizinislem");
bdiv.show();
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SERVERAYAR"},{"prm":"IZINLISTEAL"}]}))
bdiv.find("#listeyikaydet").off("click");
bdiv.find("#listeyikaydet").on("click",function(){
var btv = $("#adminizinislem").find("#izinliste").val();
var pzn = btv.split("\n").join(" ");
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"YETKI"},{"prm":"SERVERAYAR"},{"prm":"IZINLISTEKAYDET"},{"prm":pzn}]}))
});
}
});
if(maindiv.find("#AdminMenuSecim option").length>0)
{
mydata.pencere["admin0"] = maindiv;
$("#AnaTabicerik").append(maindiv);	
var tabdiv = $("#IskeletTabButon").clone();
var bdiv="";
tabdiv.removeAttr("id");
tabdiv.removeClass("Gizli");
tabdiv.addClass("tabButonOrtakNC");
tabdiv.find("#TabIDDiv").html("admin*");
tabdiv.find("#TabBaslik").html("Admin");
tabdiv.find("#TabKapatDiv").addClass("Gizli");
tabdiv.on("click",function(){
$("#AnaTabicerik > div").addClass("Gizli");
$(mydata.pencere["admin0"]).removeClass("Gizli")
$('#AnaTablar > div').removeClass("tabAktif");
tabdiv.addClass("tabAktif");
dizayn();
})
mydata.tablar["admin0"]=tabdiv;
tabdiv.insertBefore($("#TabKlavuz0"));
maindiv.find("#AdminMenuSecim").find('option')[0].selected=true;
maindiv.find("#AdminMenuSecim").trigger("change");
}
maindiv.find("#AdminYardimButon").off("click");
maindiv.find("#AdminYardimButon").on("click",function(){
if(abaslik !='' && asrc !=""){
window.DialogGoster({
        "baslik": abaslik,
        "icerik": "<iframe src='" + asrc +  "'></iframe>"
    });
}
});
}
function logsac(a,b)
{
if(parseInt(b)==0)return;	
var tabdiv = $("#IskeletTabButon").clone();
var bdiv="";	
tabdiv.removeAttr("id");
tabdiv.removeClass("Gizli");
tabdiv.addClass("tabButonOrtakNC");
tabdiv.find("#TabIDDiv").html("log*");
tabdiv.find("#TabBaslik").html("Log");
tabdiv.find("#TabKapatDiv").addClass("Gizli");
tabdiv.on("click",function(){
$("#AnaTabicerik > div").addClass("Gizli");
$(mydata.pencere["log*"]).removeClass("Gizli")
$('#AnaTablar > div').removeClass("tabAktif");
tabdiv.addClass("tabAktif");
dizayn();
})
mydata.tablar["log*"]=tabdiv;
tabdiv.insertAfter($("#TabKlavuz0"));	
var maindiv = $("#IskeletAdminLog").clone();
maindiv.removeClass("Gizli");
maindiv.addClass("OrtaFont");
maindiv.removeAttr("id");
mydata.pencere["log*"] = maindiv;
An701 ="<fieldset class='adminDisX' style='height:100%;border-style:none;'><div class='FormAyarLbl FGenX'><div id='lpenceresi'  style='width:100%;border-style:none;height: 80vh !important;max-height:none !important; overflow:auto;' ></div></div>";
An701+="</fieldset>";
maindiv.find("#AdminLogAltKisim").html(An701);
An71="";
if((a & 524288)!==0) An71+= "<div class='py-1 butonAdminOrtak  OrtaFont butonSari butonText defButon avataronay'>Avatar Onaylama</div>";
if((b & 4096)!==0) An71+= "<div class='py-1 butonAdminOrtak OrtaFont butonMavi butonText defButon giris_log'>Giri� ��k�� Loglar�</div>";
if((b & 64)!==0) An71+= "<div class='py-1 butonAdminOrtak OrtaFont butonMavi butonText defButon komut_log'>Komut Loglar�</div>";
if((b & 256)!==0) An71+= "<div class='py-1 butonAdminOrtak OrtaFont butonMavi butonText defButon spam_log'>Spam Loglar�</div>";
if((b & 1024)!==0) An71+= "<div class='py-1 butonAdminOrtak OrtaFont butonMavi butonText defButon masa_log'>Masa Loglar�</div>";
if((b & 2048)!==0) An71+= "<div class='py-1 butonAdminOrtak OrtaFont butonMavi butonText defButon ozel_log'>�zel Loglar</div>";
An71+= "<div class='py-1 butonAdminOrtak  OrtaFont butonMavi butonText defButon oyun_log'>Oyun Loglar�</div>";
maindiv.find("#AdminLogUstKisim").html(An71);
$("#AnaTabicerik").append(maindiv);
$("#lpenceresi").height(maindiv.find("fieldset").height());	
}
function aoda(P,N)
{
if(!aodaSesYetki122(P))return;
if(window.aodakapat)return;	
if("undefined" === typeof mydata.pencere["admin"+P])
{
if("undefined" === typeof mydata.aoda)mydata.aoda = [];	
var tabdiv = $("#IskeletTabButon").clone();
var bdiv="";
tabdiv.removeAttr("id");
tabdiv.removeClass("Gizli");
tabdiv.addClass("tabButonOrtakNC");
tabdiv.find("#TabIDDiv").html("admin"+P);
tabdiv.find("#TabBaslik").html(N);
tabdiv.find("#TabKapatDiv").addClass("Gizli");
tabdiv.on("click",function(){
$("#AnaTabicerik > div").addClass("Gizli");
$(mydata.pencere["admin"+P]).removeClass("Gizli");
$('#AnaTablar > div').removeClass("tabAktif");
tabdiv.addClass("tabAktif");
tabdiv.removeClass("tabYeniVeri");
admscrl(P);
dizayn();
if(mydata.aoda[P].id<mydata.aoda[P].sid)
{
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"AMESAJO"},{"prm":P},{"prm":mydata.aoda[P].sid}]}));	
}



});
mydata.tablar["admin"+P]=tabdiv;
tabdiv.insertBefore($("#TabKlavuz1"));
var maindiv = $('#IskeletOzel').clone();
maindiv.removeAttr("id");
//maindiv.find(".OzelSagAna").remove();
//maindiv.find("#ResuploadDiv").remove();
maindiv.find("#IsmarlaButonDiv").remove();
maindiv.find(".OzelSolAna").attr("style","width:75%");
maindiv.find(".OzelSagAna").attr("style","width:25%");
maindiv.find(".OzelSagAna").html('<div id="SalonNickContainer" style="height:100%;"><div id="SalonNickler"></div></div>');
maindiv.find('#ResuploadDiv').attr('style','background-image: url("' + baseUrlA+ 'res/oyun/resupload.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#TemizleButonDiv').attr('style','background-image: url("' + baseUrlA+ 'res/oyun/icon_temizle.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#GulButonDiv').attr('style','background-image: url("' + baseUrlA + window.AyarSmileyDef + '?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#GonderButonDiv').attr('style','background-image: url("' + baseUrlA+ 'res/oyun/icon_gonder.png?ver='+Mtrv97+'"); background-size: 50% 50%; background-repeat: no-repeat; background-position: center center;');
maindiv.find('#OzelScrollKaydir').prop("checked",true);
maindiv.find("#OzelYaziInp").attr("placeholder","Mesaj�n�z...");
maindiv.find("#OzelYaziInp").attr("maxlength","200");
var Lpress ='';
maindiv.find(".Mtr172").on("touchstart", function(e) {
var M = this;
Lpress = setTimeout(function(){
$(M).trigger("contextmenu");
var clientX = e.originalEvent.touches[0].clientX;
var clientY = e.originalEvent.touches[0].clientY;
SwMenu(clientX,clientY);	
},500);
});
maindiv.find(".Mtr172").on("touchend touchmove",function()
{
if(Lpress!==null){clearTimeout(Lpress);Lpress=null;};
});
var Bdiv = maindiv.find("#GulNesneDiv");
var sml=1;

Bdiv.html("");
var fragment = document.createDocumentFragment();
var ozelInput = maindiv.find("#OzelYaziInp");
var iskeletIcon = $("#IskeletSmileyIcon");
$.each(window.AyarSmileyListe, function(index, item) {
    var idata = item[0]; 
    var mdiv = iskeletIcon.clone().removeAttr("id").removeClass("Gizli");
    mdiv.attr("title", idata);
    mdiv.addClass("MtrSmileyTikla");
    var mikon = mdiv.find('#IconImg');
    mikon.attr("alt", idata).addClass("MtrS-" + index);
    fragment.appendChild(mdiv[0]);
    sml++;
});
Bdiv[0].appendChild(fragment);
Bdiv.off("click", ".MtrSmileyTikla").on("click", ".MtrSmileyTikla", function() {
    var mevcutYazi = ozelInput.val();
    var smileyKodu = $(this).attr("title");
    ozelInput.val(mevcutYazi + smileyKodu);
});




maindiv.find("#TemizleButonDiv").on("click",function()
{
dialogonay("Bu oda ile olan sohbet ge�mi�iniz temizlenecek, emin misiniz?","Onay Sorusu",function(){
ws.send(jsy({"proto": skomuter , "veri": [{"prm":"USER"},{"prm":"AMESAJT"},{"prm":P},{"prm":mydata.aoda[P].id}]})); 
})    
});
maindiv.find("#ResuploadDiv").on("click",function()
{
$("#ressec").removeAttr("disabled");	
ResGonder("admin",P);	
});
maindiv.find("#GulButonDiv").on("click",function(event)
{
event.stopPropagation();  
maindiv.find(".Mtr562").blur();
maindiv.find("#GulNesneDiv").toggleClass("Gizli");    
});
maindiv.find("#OzelYaziInp").on("keydown",function(e)
{
if (e.keyCode === 9)return false;
if (e.key === 'Enter' || e.keyCode === 13)
{
e.preventDefault();
amesaj(P,this.value);	
this.value = '';
return false;
}    
});
maindiv.find("#GonderButonDiv, #GonderButonMobilDiv").on("click",function()
{
var msa = maindiv.find("#OzelYaziInp");
amesaj(P,msa.val());
msa.val("");    
});
var html = '<div class="RenkSohbetTemizlendi Yazilar OrtaFont" >----------------------------------------------------------------</div>';	

if(P=="1")
{
html = '<div class="RenkSohbetTemizlendi Yazilar OrtaFont" >*** Buras� Admin Odas�d�r.</div>';	
	
}	
if(P=="2")
{
html = '<div class="RenkSohbetTemizlendi Yazilar OrtaFont" >*** Buras� Yay�nc� Odas�d�r.</div>';
}
if(P=="3")
{
html = '<div class="RenkSohbetTemizlendi Yazilar OrtaFont" >*** Buras� Yay�nc� Sohbet Odas�d�r.</div>';
}	
html+= '<div class="RenkSohbetTemizlendi Yazilar OrtaFont" >----------------------------------------------------------------</div>';	
maindiv.find("#OzelYaziTahtasi").html(html);
sesButonuEkle(maindiv,P,"aoda");
mydata.pencere["admin"+P] = maindiv;
$("#AnaTabicerik").append(maindiv);
ws.send(jsy({"proto": skomuter , "veri": [{"prm":"USER"},{"prm":"AMESAJG"},{"prm":P}]}));
mydata.aoda[P] = {};
mydata.aoda[P].id=0;
mydata.aoda[P].sid=0; 
mydata.ausers = [];
mydata.ausers[P] = [];
}
}
//admin sonu
var SEn = "undefined" !== typeof window.screen && null != window.screen && "undefined" !== typeof window.screen.width && null != window.screen.width ? function() {
return window.screen.width
} : function() {
return screen.width
},
SBoy = "undefined" !== typeof window.screen && null != window.screen && "undefined" !== typeof window.screen.height && null != window.screen.height ? function() {
return window.screen.height
} : function() {
return screen.height
},
En = "undefined" !== typeof document.body && null != document.body && "undefined" !== typeof document.body.clientWidth &&
null != document.body.clientWidth ? function() {
return document.body.clientWidth
} : "undefined" !== typeof document.documentElement && null != document.documentElement && "undefined" !== typeof document.documentElement.clientWidth && null != document.documentElement.clientWidth ? function() {
return document.documentElement.clientWidth
} : function() {
return window.innerWidth
},
Boy = "undefined" !== typeof document.body && null != document.body && "undefined" !== typeof document.body.clientHeight && null != document.body.clientHeight ? function() {
return document.body.clientHeight
} :
"undefined" !== typeof document.documentElement && null != document.documentElement && "undefined" !== typeof document.documentElement.clientHeight && null != document.documentElement.clientHeight ? function() {
return document.documentElement.clientHeight
} : function() {
return window.innerHeight
};
function crkp(d)
{
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"USER"},{"prm":"CRPK"},{"prm":d}]}));
}
function psktar()
{
 ws.send(jsy({"proto": skomuter, "veri": [{"prm":"USER"},{"prm":"ONLINEPUAN"},{"prm":25000}]}));    
}
function metandroidservice(dtm)
{
device= "Android";
cversiyon = dtm;
if(dtm=="95")location.href="facebook.api?api="+FacebookAppId;
if(cversiyon=="96")
{
mydata.clk = 1;
try{
mtrapservice.appdrm(0);	
}
catch(e){}	
}
}
function diakapat()
{
$("#extramodal").find("#DlgButonKapat").trigger("click");
}
function logac(P,S)
{
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"LOG"},{"prm":P},{"prm":S}]}));	
return;	
}
function nickmenu(N,Y)
{
if(Y=="")Y="lobi";
var K = "0";
if(Y=="masa")
{
actt =  $(".tabAktif").find("#TabIDDiv").text();	
K = actt.split("masa")[1];
}
if(Y=="lobi")
{
if($(mydata.usersd[N]).length>0){
var usercilick = $(mydata.usersd[N]);
var userdivs = usercilick.closest("#SalonNickler");
userdivs.scrollTop(0);
var scrt = (usercilick.offset().top - (userdivs.offset().top));
userdivs.scrollTop(scrt);
$(userdivs).find(".SeciliNick").removeClass("SeciliNick");
$(usercilick).addClass("SeciliNick");
}		
}
$("#modalNickSalonTekTik").addClass("show");
$("#modalNickSalonTekTik").find(".btn-close, #DlgButonIptal").on("click",function(){$("#modalNickSalonTekTik").removeClass("show");});	
$("#modalNickSalonTekTik").find("#modalbaslik").html(nduzelt(N)+" - H�zl� Men�");	
$("#DlgButonOzeleGit").off("click");
$("#DlgButonOzeleGit").on("click",function(){
$("#modalNickSalonTekTik").removeClass("show");
ozelac(N,1);	
});
$("#DlgButonTabYap1").off("click");
$("#DlgButonTabYap1").on("click",function(){
$("#modalNickSalonTekTik").removeClass("show");
if(Y=="lobi")
{
var lbm = $(mydata.pencere["lobi0"]).find("#SalonYaziInp").val();
lbm = lbm.trim();
var dms = "";
if(lbm.length>0) dms+= " ";
dms+= "@" + N+" ";	
$(mydata.pencere["lobi0"]).find("#SalonYaziInp").val(lbm+dms);
$(mydata.pencere["lobi0"]).find("#SalonYaziInp").focus();	
}
else
{
var lbm = $(mydata.pencere["masa"+K]).find("#MasaOkeyYaziInp").val();
lbm = lbm.trim();
var dms = "";
if(lbm.length>0) dms+= " ";
dms+= N+" ";	
$(mydata.pencere["masa"+K]).find("#MasaOkeyYaziInp").val(lbm+dms);
$(mydata.pencere["masa"+K]).find("#MasaOkeyYaziInp").focus();	
}	
});
$("#DlgButonTabYap2").off("click");
$("#DlgButonTabYap2").on("click",function(){
$("#modalNickSalonTekTik").removeClass("show");
if(Y=="lobi")
{
$(mydata.pencere["lobi0"]).find("#SalonYaziInp").val("@" + N+" ");
$(mydata.pencere["lobi0"]).find("#SalonYaziInp").focus();	
}
else
{
$(mydata.pencere["masa"+K]).find("#MasaOkeyYaziInp").val(N+" ");
$(mydata.pencere["masa"+K]).find("#MasaOkeyYaziInp").focus();	
}
});
$("#DlgButonHosgeldiniz").off("click");
$("#DlgButonHosgeldiniz").on("click",function(){
$("#modalNickSalonTekTik").removeClass("show");
var CMR = $("#modalHazirMsgSalon");	
if(Y=="lobi")
{
CMR.addClass("show");
CMR.find(".btn-close, #DlgButonIptal").off("click");
CMR.find(".btn-close, #DlgButonIptal").on("click",function(){CMR.removeClass("show");});
CMR.find("#modalbaslik").html(N+" (Lobi) - Haz�r Mesajlar");
CMR.find("#SlctHgMsg").empty();
var lbm = window.AyarHazirMsjLobiNickListe;
for(ia=0;ia<lbm.length;ia++)
{
var msa = lbm[ia](N);
opH = "<option value='"+ia+"'>"+msa+"</option>"; 
CMR.find("#SlctHgMsg").append(opH);	
}
CMR.find("#DlgButonTamam").off("click");
CMR.find("#DlgButonTamam").on("click",function(){
var smj = CMR.find("#SlctHgMsg").val();
if(smj == null){
dialoguyari("G�nderilecek mesaj se�in","Hata",null);
return;
}
var msj = lbm[smj](N);
if("undefined" != typeof msj && null != msj) ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"LMESAJ"},{"prm":msj}]}));
CMR.removeClass("show");	
});
}
else
{
CMR.addClass("show");
CMR.find(".btn-close, #DlgButonIptal").off("click");
CMR.find(".btn-close, #DlgButonIptal").on("click",function(){CMR.removeClass("show");});
CMR.find("#modalbaslik").html(N+" (Masa) - Haz�r Mesajlar");
CMR.find("#SlctHgMsg").empty();
var lbm = window.AyarHazirMsjMasaNickListe;
for(ia=0;ia<lbm.length;ia++)
{
var msa = lbm[ia](N);
opH = "<option value='"+ia+"'>"+msa+"</option>"; 
CMR.find("#SlctHgMsg").append(opH);	
}
CMR.find("#DlgButonTamam").off("click");
CMR.find("#DlgButonTamam").on("click",function(){
var smj = CMR.find("#SlctHgMsg").val();
if(smj == null){
dialoguyari("G�nderilecek mesaj se�in","Hata",null);
return;
}
var msj = lbm[smj](N);
if("undefined" != typeof msj && null != msj) ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"MMESAJ"},{"prm":K},{"prm":msj}]}));
CMR.removeClass("show");	
});
}
});
}

function anickmenu(N,Y,I)
{
var CMR = $("#modalNickSalonTekTik")
CMR.addClass("show");
CMR.find(".btn-close, #DlgButonIptal").on("click",function(){
CMR.find("#DlgButonHosgeldiniz").removeClass("Gizli");
CMR.removeClass("show");
$(mydata.pencere["admin"+Y]).find(".sonid"+I).removeClass("SeciliMesaj");
CMR.find("#DlgButonMesSil").remove();
});	
CMR.find("#DlgButonMesSil").remove();
CMR.find("#modalbaslik").html(nduzelt(N)+" - H�zl� Men�");
$("#DlgButonOzeleGit").off("click");
$("#DlgButonOzeleGit").on("click",function(){
CMR.removeClass("show");
ozelac(N,1);	
});
$("#DlgButonTabYap1").off("click");
$("#DlgButonTabYap1").on("click",function(){
CMR.removeClass("show");

var lbm = $(mydata.pencere["admin"+Y]).find("#OzelYaziInp").val();
lbm = lbm.trim();
var dms = "";
if(lbm.length>0) dms+= " ";
dms+= N+" ";	
$(mydata.pencere["admin"+Y]).find("#OzelYaziInp").val(lbm+dms);
$(mydata.pencere["admin"+Y]).find("#OzelYaziInp").focus();	
});
$("#DlgButonTabYap2").off("click");
$("#DlgButonTabYap2").on("click",function(){
CMR.removeClass("show");
$(mydata.pencere["admin"+Y]).find("#OzelYaziInp").val(N+" ");
$(mydata.pencere["admin"+Y]).find("#OzelYaziInp").focus();	
});
if(N==mydata.kull || (mydata.lobidata.yetkib & 33554432) !== 0) CMR.find("#DlgIcerikStr").append('<div id="DlgButonMesSil" class="btn btn-danger butonText OrtaFont">Se�ili Mesaj� Sil</div>');
$("#DlgButonMesSil").off("click");
$("#DlgButonMesSil").on("click",function(){
dialogonay("Se�ti�iniz Mesaj herkesten tamamen silinecek, emin misiniz?","Onay",function(){
ws.send(jsy({"proto": "Mtr697", "veri": [{"prm":"USER"},{"prm":"AMESAJS"},{"prm":Y},{"prm":I}]}));	
CMR.find("#DlgButonHosgeldiniz").removeClass("Gizli");
CMR.removeClass("show");
CMR.find("#DlgButonMesSil").remove();
});
});
CMR.find("#DlgButonHosgeldiniz").addClass("Gizli");
}
function avonayac()
{
ws.send(jsy({"proto": skomuter, "veri": [{"prm":"AVATLOG"},{"prm":0}]}));	
return;
}
function nduzelt(N)
{
//N = N.split("<").join("&lt;");
//N = N.split(">").join("&gt;");
N = N.replace(/&/g, "&amp;").replace(/>/g, "&gt;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

return N;

}

function usclick(busr)
{
nickmenu(busr,"lobi");
return;
if($(mydata.usersd[busr]).length>0){
var usercilick = $(mydata.usersd[busr]);
var userdivs = usercilick.closest("#SalonNickler");
userdivs.scrollTop(0);
var scrt = (usercilick.offset().top - (userdivs.offset().top));
userdivs.scrollTop(scrt);
usercilick.trigger("click");
$("#SalonYaziInp").val($("#SalonYaziInp").val()+ "@"+ busr+ " ");
$("#SalonYaziInp").focus();
}	
}
var TkM = [];
function SureB(a,b,c)
{
if("undefined" !== typeof TkM[a])clearTimeout(TkM[a]);
TkM[a] = setTimeout(function(){
if("undefined" !== typeof ws)ws.send(jsy({ "proto": "Mtr697", "veri": [{"prm":"MASA"},{"prm":"SUREB"},{"prm":a},{"prm":b}]}));
},strInt(c)*1E3);
}
function strInt(g)
{
if("string" == typeof g)
{
return parseInt(g);	
}	
else if("number" == typeof g)
{
return g;	
}	
else 
{
return g;	
}	
}
function strC(g)
{
if("string" == typeof g)
{
return g;	
}	
else if("number" == typeof g)
{
return ""+g+"";	
}	
else 
{
return ""+g+"";	
}	
}
function validateEmail($email) {
  var emailReg = /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/;
  return emailReg.test( $email );
}
function dekranc() {
  try{ document.createEvent("TouchEvent"); return true; }
  catch(e){ return false; }
}


async function fingerP() {
  try {
	  if ("undefined" === typeof mydata.finger) mydata.finger="0";
   if (mydata.finger != "0") return;
   var cvarmi = getCookie("SiteF");
   var cvarmis = getCookie("SiteFs");
  // if(cvarmi && cvarmis)
   if(cvarmi)
   {
	mydata.finger = cvarmi;   
  return; 
   }
  setCookie("SiteFs","1",10); 
    const fingerModule = await import('https://api.metaren.com/fingerid.php');
    const getBenimProKimligim = fingerModule.getBenimProKimligim;
    const kimlik = await getBenimProKimligim();
    if (kimlik) {
     const profilId = kimlik.profil_id;
      mydata.finger = profilId;
      setCookie("SiteF",mydata.finger,86400);  
    } else {
      mydata.finger = "0";
    }
  } catch (error) {
    console.error('Merkezi kimlik tespiti hatas�:', error);
    mydata.finger = "0";
  }
}


function isMobile() {
    try{ document.createEvent("TouchEvent"); return true; }
    catch(e){ return false; }
}
function deviceType() {
    var width = Math.max(document.documentElement.clientWidth, window.innerWidth || 0);
    var height = Math.max(document.documentElement.clientHeight, window.innerHeight || 0),screenType;
    if (isMobile()){
        if ((width <= 650 && height <= 900) || (width <= 900 && height <= 650))
            screenType = true; //mobile
        else
            screenType = true; //tablet
    }
    else
        screenType = false;
  return screenType;
}
function preloadBackgroundImagesForSelectors(targetSelectors) {
  if (!targetSelectors || targetSelectors.length === 0) {
     return;
  }

  const imageUrls = new Set();
  const urlRegex = /url\(['"]?(.*?)['"]?\)/i;

  for (const styleSheet of document.styleSheets) {
    try {
      for (const rule of styleSheet.cssRules || styleSheet.rules) {
        
        if (rule.style && rule.selectorText) {
          const selectorMatches = targetSelectors.some(target => rule.selectorText.includes(target));
          if (selectorMatches) {
            const backgroundImage = rule.style.backgroundImage;
            if (backgroundImage && backgroundImage !== 'none') {
              const images = backgroundImage.split(',');
              images.forEach(image => {
                const match = image.match(urlRegex);
                if (match && match[1]) {
                  const url = match[1];
                  imageUrls.add(url);
                }
              });
            }
          }
        }
      }
    } catch (e) {

    }
  }
 imageUrls.forEach(url => {
    const img = new Image();
    img.src = url;
	preloadedI.push(img);
	$('#Mtr896').append(img);
  });
  return preloadedI;
}
function getCookie(name) {
  let nameEQ = name + "=";
  let ca = document.cookie.split(';');
  for(let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) == ' ') {
      c = c.substring(1, c.length);
    }
    if (c.indexOf(nameEQ) == 0) {
        return c.substring(nameEQ.length, c.length);
    }
  }
  return null;
}





function setCookie(n,v,d) {
var d1s = new Date();
d1s.setTime(d1s.getTime() + (d * (1000)));
document.cookie = `${n}=${v};expires=${d1s.toGMTString()};Path=/;SameSite=Lax;Secure`; 
}


function getParameterByName(name, url = window.location.href) {
    name = name.replace(/[\[\]]/g, '\\$&');
    var regex = new RegExp('[?&]'+name+'(=([^&#]*)|&|#|$)'),
        results = regex.exec(url);
    if (!results) return null;
    if (!results[2]) return '';
    return decodeURIComponent(results[2].replace(/\+/g, ' '));
}
function SwMenu(clientX,clientY)
{
var CMR = 	$(".context-menu-root");
var tMen = $(".context-menu-root");
var windowHeight = $(window).height()/2;
var windowWidth = $(window).width()/2;
if(clientY > windowHeight && clientX <= windowWidth) {
  CMR.css("left", clientX);
  CMR.css("bottom", $(window).height()-clientY);
  CMR.css("right", "auto");
  CMR.css("top", "auto");
} else if(clientY > windowHeight && clientX > windowWidth) {
  CMR.css("right", $(window).width()-clientX);
  CMR.css("bottom", $(window).height()-clientY);
  CMR.css("left", "auto");
  CMR.css("top", "auto");
} else if(clientY <= windowHeight && clientX <= windowWidth) {
  CMR.css("left", clientX);
  CMR.css("top", clientY);
  CMR.css("right", "auto");
  CMR.css("bottom", "auto");
} else {
  CMR.css("right", $(window).width()-clientX);
  CMR.css("top", clientY);
  CMR.css("left", "auto");
  CMR.css("bottom", "auto");
}
}

/* V68: Tavla UI and markup loaded without replacing the site's PHP. */
(function(){
 var src=document.currentScript&&document.currentScript.src,base=src||document.baseURI;
 var css=document.createElement('link');css.rel='stylesheet';css.href=new URL('css/tavla.css?v=147',base).href;document.head.appendChild(css);
 var loaded=false,mounted=false;
 function mount(){if(mounted)return true;var old=$('#pistimasaac');if(!old.length)return false;
  var p=old.clone(false);p.find('[id]').each(function(){this.id=this.id.replace(/^pst/,'tvl');});p.attr('id','tavlamasaac').removeClass('active').find('form').attr('class','tvl-create');p.find('#tvlShowCards').closest('label').remove();p.find('#tvlEls').closest('.FormAyarLbl').children('label').first().text('Ka\u00e7 El :');p.find('#tvlEls option').each(function(){this.value=this.value;this.text=this.value+' El';});old.before(p);
  var b=$('<button type="button" class="masa-tab" data-tab="tavlamasaac" style="display:none">Tavla</button>');$('[data-tab="pistimasaac"]').after(b);b.on('click',function(){if(!lobiOyunIzinli('TAV'))return;var m=$('#yenimasamodal');m.find('.masa-tab,.tab-content').removeClass('active');b.addClass('active');p.addClass('active');});
  $('#SalonMasaOyunFiltre').append('<option value="TAV">Tavla</option>');$('[data-rozet-filtre="PST"]').after('<button type="button" class="masa-filtre-btn masa-filtre-tavla" data-rozet-filtre="TAV" aria-pressed="false" style="display:none"><span class="masa-filtre-isaret">&#9861;</span> Tavla</button>');mounted=true;return true;
 }
 function init(){if(!mount()||!loaded)return;if(mydata&&mydata.lobidata&&lobiOyunIzinli('TAV')){masaAcSekmeleriniAyarla();window.MtrTavla.send('LIST');}}
 var j=document.createElement('script');j.src=new URL('tavla.js?v=143',base).href;j.charset='UTF-8';j.onload=function(){loaded=true;$(init);};document.head.appendChild(j);$(init);
})();
