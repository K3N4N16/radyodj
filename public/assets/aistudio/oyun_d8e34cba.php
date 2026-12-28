<?php 
	$Sayfa = @$_GET["Sayfa"];
	if (!isset($Sayfa) || empty($Sayfa))
$Sayfa = "/";
	if ($Sayfa == "Cikis") {
	 session_start();   
$_SESSION = array();
unset($_COOKIE["SiteN"]);
unset($_COOKIE["SiteH"]);
unset($_COOKIE["SiteM"]);
@setcookie("SiteN", "", -1, "/");
@setcookie("SiteH", "", -1, "/");
@setcookie("SiteM", "", -1, "/");
$SessHash = "";
$SessNick = "";
$SessMisafir = "";
echo "<script>location.href = '/'</script>";
exit;
	}
@header("Content-Type: text/html; charset=ISO-8859-9");
@include_once dirname(__FILE__) . "/php/ayar.php";
	@include_once dirname(__FILE__) . "/php/site.php";
	@include_once dirname(__FILE__) . "/frame_ayar.php";
	global $AyarlarFrm, $Ayarlar, $SessNick, $SessHash, $SessMisafir;
	
	
$Ver = @$Ayarlar["versiyon"];
$CDN = (isset($Ayarlar["CDN_URL"])) ? $Ayarlar["CDN_URL"] : "";
$device=""; 
$device = @$_GET['device'];
$Ver = @$Ayarlar["versiyon"];
if (!isset($Ver) || empty($Ver))
$Ver = date("Y.m.d");
//$Ver = mt_rand(1000000,9999999);
$OyunTipi = @$_GET["OyunTipi"];
if (!isset($OyunTipi) || empty($OyunTipi))
$OyunTipi = 1;
$SiteModu = @$_GET["SiteModu"];
if (!isset($SiteModu) || empty($SiteModu))$SiteModu = 0;
if (Dolumu($_GET['Nick']))$SessNick = $_GET['Nick'];
if (Dolumu($_GET['Hash']))$SessHash = $_GET['Hash'];
$GirisYapilimi = GirisVar();
$OdaPort = "";
$OdaPort = @$_GET['Port'];
if(isset($_GET['device']) && $_GET['device']=="Android" && isset($SessNick) && $SessNick != "" && isset($SessHash) && $SessHash != "" && !Dolumu($_GET['Nick']))
{
$yonlen = "?Nick=".	$SessNick."&Hash=".$SessHash."&Port=".$OdaPort."&OyunTipi=".$OyunTipi;
header("location:" . $yonlen);
exit;	
}
$Sonuclar = SonucAl();
?>
<!DOCTYPE html>
<html lang="tr-TR">
<head>
<title>Oyun Salon</title>
<meta http-equiv='Content-Type' content='text/html; charset=ISO-8859-9' />
	<meta name='viewport' content='width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no, interactive-widget=resizes-visual' />
	<meta name='apple-mobile-web-app-title' content='Metaren' />
	<meta name='apple-mobile-web-app-capable' content='yes'>
	<meta name='HandheldFriendly' content='true' />
	<meta name="robots" content="index, follow">
	<link rel='icon' type='image/png' href='res/favicon.png' />
	<link rel='favicon' type='image/png' href='res/favicon.png' />
	<link href="css/bootstrap.min.css" rel="stylesheet">
	<link rel='stylesheet' type='text/css' href='css/Font.css?v=<?php echo $Ver; ?>'>
<link rel='stylesheet' type='text/css' href='css/jquery-ui.css'>
	<link rel='stylesheet' type='text/css' href='css/plugins.css'>
	<link rel='stylesheet' type='text/css' href='css/system.css?v=<?php echo $Ver; ?>-toolbar20261103v5'>
	<link rel='stylesheet' type='text/css' href='css/colors.css?v=<?php echo $Ver; ?>'>
       <link rel="stylesheet" type="text/css" href="css/turnuva.css?v=<?php echo $Ver; ?>-trn4">	
	<link rel='stylesheet' type='text/css' href='okeylisans/croppie.css'>
	<link rel="stylesheet" href="bootstrap/font/bootstrap-icons.css">
		<!--[if lt IE 8]><script charset='ISO-8859-9' type='text/javascript' src='js/json.js?v=<?php echo $Ver; ?>'></script><![endif]-->
	<!--[if lte IE 9]><script charset='ISO-8859-9' type='text/javascript' src='js/iesupport.js?v=<?php echo $Ver; ?>'></script><![endif]-->
<script charset='ISO-8859-9' type='text/javascript' src='js/jquery-1.11.3.min.js?v=<?php echo $Ver; ?>'></script>
<script charset='ISO-8859-9' type="text/javascript" src="js/jquery-ui.js?v=<?php echo $Ver; ?>"></script>
<script charset='ISO-8859-9' type='text/javascript' src='js/plugins.js?v=<?php echo $Ver; ?>'></script>
<link rel="stylesheet" href="css/jquery.contextMenu.min.css">
<script src="js/jquery.contextMenu.min.js"></script>
<script src="js/jquery.ui.position.js"></script>
<script charset='ISO-8859-9' type='text/javascript' src='ayarlar.js?v=<?php echo $Ver; ?>1'></script>
<script charset='ISO-8859-9' type='text/javascript' src='ayarlar.ortak.js?v=<?php echo $Ver; ?>1'></script>
<script src="js/ios-klavye-fix.js?v=<?php echo $Ver; ?>6"></script>
<script charset='ISO-8859-9' type='text/javascript' src='oyun.js?v=<?php echo $Ver; ?>-v92-tvl93-v147'></script>
<link rel="stylesheet" href="css/oyun101.css?v=<?php echo $Ver; ?>-v92-v139">
<script charset="UTF-8" src="oyun101.js?v=<?php echo $Ver; ?>-v92-v139"></script>
<link rel="stylesheet" href="css/oyunpisti.css?v=<?php echo $Ver; ?>-v92-v136">
<script charset="UTF-8" src="oyunpisti.js?v=<?php echo $Ver; ?>-v92-v136"></script>
<script charset='ISO-8859-9' type='text/javascript' src='modul.js?v=<?php echo $Ver; ?>'></script>
<script charset='ISO-8859-9' type="text/javascript" src="js/jquery.ui.touch-punch.min.js"></script>
<script charset='ISO-8859-9' type='text/javascript' src='okeylisans/croppie.js'></script>
<script charset='ISO-8859-9' type='text/javascript'>
var Tip="<?php echo $OyunTipi; ?>",
baseUrl = "<?php echo $CDN; ?>",
    Mod="<?php echo $SiteModu; ?>",
	giris="<?php echo $GirisYapilimi; ?>",
   Port = "<?php echo $OdaPort; ?>",
	ServerSaat=<?php echo @strtotime(@date("Y-m-d H:i:s")); ?>,
OyunVersion = "<?php echo $Ver; ?>",
FacebookAppId = "<?php echo ((@$Ayarlar["FacebookAcik"] == true)?@$Ayarlar["FacebookAppId"]:"0"); ?>",
FacebookCins = <?php echo ((@$Ayarlar["FacebookCinsiyetKullan"] == true)?"1":"0"); ?>;
	function GameStart() {
	 if (typeof MtrStart === "undefined") {
				alert("Oyun motoru y�klenemedi, oyunu yeniden y�klemek i�in, Tamam'a bas�n�z...");
				document.location.reload();

			} else {

MtrStart();

}
}
</script>
<style id="OyunStyle"></style>
<style id="mtr-layer-v108">
/* V108: keep game artwork below popups without changing board geometry. */
#SalonMasalar { isolation: isolate; }
.tvl-page .tvl-field { isolation: isolate; }
#yenimasamodal.modal, #yenibatakmasamodal.modal { z-index: 1060 !important; }
/* jQuery contextMenu uses a body-level menu and a separate click-catcher. */
body > #context-menu-layer { z-index: 1038 !important; }
body > .context-menu-list.iw-cm-menu { z-index: 1039 !important; }
body > .context-menu-list.tvl-context-menu-v108 { z-index: 1039 !important; }
</style>
<style id="MtrMasaSohbetV120">
@media(max-width:800px),(max-height:560px){
/* V120: Okey-style mobile table chat, shared by all five games. */
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa{position:relative!important;display:block!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;flex:0 0 auto!important;padding:0!important;box-sizing:border-box!important;overflow:visible!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX, #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form{display:flex!important;flex-flow:row wrap!important;align-items:center!important;align-content:flex-start!important;justify-content:flex-start!important;gap:2px!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;min-width:0!important;margin:0!important;padding:0!important;box-sizing:border-box!important;position:relative!important;overflow:visible!important;float:none!important;flex:0 0 auto!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX > .IconYaziTp{display:contents!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #GonderButonDiv{display:none!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #GonderButonMobilDiv, #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #GonderButonDiv{display:flex!important;position:relative!important;inset:auto!important;float:none!important;order:0!important;flex:0 0 32%!important;width:32%!important;min-width:0!important;max-width:none!important;height:40px!important;min-height:40px!important;max-height:40px!important;align-items:center!important;justify-content:flex-start!important;box-sizing:border-box!important;margin:0!important;padding:0 10px!important;background-image:none!important;cursor:pointer;touch-action:manipulation;font-size:13px!important;font-weight:bold;line-height:1.15!important;white-space:nowrap;border-radius:4px!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #GonderButonMobilDiv > table{visibility:visible!important;width:100%!important;height:100%!important;margin:0!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #GonderButonMobilDiv > table td{vertical-align:middle!important;text-align:left!important;white-space:nowrap!important}
#AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #GonderButonDiv .m101-chat-tool-art{display:none!important}
#AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #GonderButonDiv::after{content:"G\00f6nder";color:inherit}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX > .IconYaziB:not(#GonderButonDiv), #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form > .m101-chat-icon:not(#GonderButonDiv), #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form > .mtr-voice-mic{position:relative!important;inset:auto!important;float:none!important;order:6;flex:0 0 min(40px,11.5%)!important;width:min(40px,11.5%)!important;min-width:0!important;max-width:40px!important;height:40px!important;min-height:40px!important;max-height:40px!important;margin:0!important;padding:0!important;box-sizing:border-box!important;align-self:center!important;border-radius:4px!important;line-height:1!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #GulButonDiv, #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #GulButonDiv{order:2!important;margin-left:auto!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX .mtr-voice-mic, #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form .mtr-voice-mic{order:3!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #ResuploadDiv, #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #ResuploadDiv{order:4!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #IsmarlaButonDiv, #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #IsmarlaButonDiv{order:5!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #TemizleButonDiv{order:6!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX > .Gizli{display:none!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX form{display:block!important;position:relative!important;inset:auto!important;float:none!important;order:10!important;flex:0 0 100%!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important;padding:0!important;box-sizing:border-box!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #MasaOkeyYaziInp, #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #MasaOkeyYaziInp{display:block!important;position:relative!important;inset:auto!important;float:none!important;order:10!important;flex:0 0 100%!important;width:100%!important;min-width:0!important;max-width:100%!important;height:34px!important;min-height:34px!important;max-height:34px!important;margin:0!important;padding:4px 6px!important;box-sizing:border-box!important;font-size:16px!important}
#AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > #GulNesneDiv, #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > #IsmarlaNesneDiv{bottom:100%;top:auto}
#AnaTabicerik .m101-native-tab #m101-messages > .m101-smiley-picker{bottom:76px!important;max-height:calc(100% - 78px)}
}
/* V120: Okey-style mobile table chat, shared by all five games. */
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa{position:relative!important;display:block!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;flex:0 0 auto!important;padding:0!important;box-sizing:border-box!important;overflow:visible!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX, body.IlkMobil #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form{display:flex!important;flex-flow:row wrap!important;align-items:center!important;align-content:flex-start!important;justify-content:flex-start!important;gap:2px!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;min-width:0!important;margin:0!important;padding:0!important;box-sizing:border-box!important;position:relative!important;overflow:visible!important;float:none!important;flex:0 0 auto!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX > .IconYaziTp{display:contents!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #GonderButonDiv{display:none!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #GonderButonMobilDiv, body.IlkMobil #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #GonderButonDiv{display:flex!important;position:relative!important;inset:auto!important;float:none!important;order:0!important;flex:0 0 32%!important;width:32%!important;min-width:0!important;max-width:none!important;height:40px!important;min-height:40px!important;max-height:40px!important;align-items:center!important;justify-content:flex-start!important;box-sizing:border-box!important;margin:0!important;padding:0 10px!important;background-image:none!important;cursor:pointer;touch-action:manipulation;font-size:13px!important;font-weight:bold;line-height:1.15!important;white-space:nowrap;border-radius:4px!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #GonderButonMobilDiv > table{visibility:visible!important;width:100%!important;height:100%!important;margin:0!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #GonderButonMobilDiv > table td{vertical-align:middle!important;text-align:left!important;white-space:nowrap!important}
body.IlkMobil #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #GonderButonDiv .m101-chat-tool-art{display:none!important}
body.IlkMobil #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #GonderButonDiv::after{content:"G\00f6nder";color:inherit}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX > .IconYaziB:not(#GonderButonDiv), body.IlkMobil #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form > .m101-chat-icon:not(#GonderButonDiv), body.IlkMobil #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form > .mtr-voice-mic{position:relative!important;inset:auto!important;float:none!important;order:6;flex:0 0 min(40px,11.5%)!important;width:min(40px,11.5%)!important;min-width:0!important;max-width:40px!important;height:40px!important;min-height:40px!important;max-height:40px!important;margin:0!important;padding:0!important;box-sizing:border-box!important;align-self:center!important;border-radius:4px!important;line-height:1!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #GulButonDiv, body.IlkMobil #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #GulButonDiv{order:2!important;margin-left:auto!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX .mtr-voice-mic, body.IlkMobil #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form .mtr-voice-mic{order:3!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #ResuploadDiv, body.IlkMobil #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #ResuploadDiv{order:4!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #IsmarlaButonDiv, body.IlkMobil #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #IsmarlaButonDiv{order:5!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #TemizleButonDiv{order:6!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX > .Gizli{display:none!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX form{display:block!important;position:relative!important;inset:auto!important;float:none!important;order:10!important;flex:0 0 100%!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;margin:0!important;padding:0!important;box-sizing:border-box!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > .FGenX #MasaOkeyYaziInp, body.IlkMobil #AnaTabicerik .m101-native-tab #m101-messages .m101-chat-form #MasaOkeyYaziInp{display:block!important;position:relative!important;inset:auto!important;float:none!important;order:10!important;flex:0 0 100%!important;width:100%!important;min-width:0!important;max-width:100%!important;height:34px!important;min-height:34px!important;max-height:34px!important;margin:0!important;padding:4px 6px!important;box-sizing:border-box!important;font-size:16px!important}
body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > #GulNesneDiv, body.IlkMobil #AnaTabicerik #MasaYaziAlani #YaziKutusuMasa > #IsmarlaNesneDiv{bottom:100%;top:auto}
body.IlkMobil #AnaTabicerik .m101-native-tab #m101-messages > .m101-smiley-picker{bottom:76px!important;max-height:calc(100% - 78px)}
</style>
</head>
<body class='Mtr5896842' onload="GameStart()">
<div id="Mtr896" style="display: none;">&nbsp;</div>
<div id="Mtr897" style="display: none;"></div>
<div id='Mtr675' class='Gizli'>&nbsp;</div>

<div class="modal fade OrtaFont" id="splash" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content" style="width:95% !important;">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Oyun Y�kleniyor...</h6>
        </div>
      <div class="modal-body">
      <div id='icerik' >&nbsp;</div>
			<div style='clear: both;'></div>
			<div class="progress" style="height:50px;">
<div class="progress-bar progress-bar-striped progress-bar-animated" role="progressbar" style="width: 0%" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100"></div>
</div>
      </div>
      </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="TarayiciGuncelle" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Taray�c�n�z, bu oyunu �al��t�ram�yor.</h6>
        </div>
      <div class="modal-body">
     <div class='FGenY OrtaFont'>
			L�tfen taray�c�n�z� g�ncelleyiniz.<br />�nerilen taray�c�lar (�zerlerine t�klayabilirsiniz) :
			</div>
			<div id='icerik' class='FGenY'>
				<div class='FGenY25'>
					<a href='http://www.google.com/chrome/' class='Tiklanabilir' target='_blank'>
						<img src='res/tarayici/chrome.png' class='Tiklanabilir Mtr5654'/><br />Chrome
					</a>
				</div>
				<div class='FGenY25Mr'>
				<a href='http://www.mozilla.org/tr/firefox/new/' class='Tiklanabilir' target='_blank'>
					<img src='res/tarayici/firefox.png' class='Tiklanabilir Mtr5654'/><br />Firefox
					</a>
				</div>
				<div class='FGenY25Mr'>
					<a href='http://www.opera.com/tr/' class='Tiklanabilir' target='_blank'>
						<img src='res/tarayici/opera.png' class='Tiklanabilir Mtr5654'/><br />Opera
					</a>
				</div>
				<div class='FGenY25Mr'>
					<a href='http://browser.yandex.com.tr/' class='Tiklanabilir' target='_blank'>
						<img src='res/tarayici/yandex.png' class='Tiklanabilir Mtr5654'/><br />Yandex
					</a>
				</div>
			</div>
      </div>
      
    </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="mobildeaktif" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Mobil ��erik Aktif De�il</h6>
              </div>
      <div class="modal-body">
      <div id='icerik' class='FGenY'>
				Mobil i�erik �u an i�in aktif de�ildir.<br />
				�leriki bir tarihte, mobil i�erik sa�lanacakt�r.<br />
				Anlay���n�z i�in te�ekk�r ederiz.
			</div>
      </div>
        </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="SaatYanlis" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">HATA!</h6>
        </div>
      <div class="modal-body">
      <div id='icerik' class='FGenY'>
	Bilgisayar�n�z�n saati yanl��t�r.<br />
	L�tfen bilgisayar tarihinizi d�zeltip;<br />
  taray�c�n�z� kapat�p, tekrar a��p,<br />
oyuna o �ekilde giriniz.<br /><br />
Sebep : Oyun, g�venli ileti�im kurallar�n� (SSL) <br />
kullanmaktad�r, Bu durum gere�i, bilgisayar�n�z�n <br />
tarihi do�ru olmak zorundad�r.<br />
</div>
      </div>
       </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="CookieKapali" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">HATA!</h6>
        
      </div>
      <div class="modal-body">
     <div id='icerik' class='FGenY'>
Taray�c�n�zda �erez kullan�m� pasif durumdad�r.<br />
Oyuna giri� yapabilmeniz i�in, �erezlerinizi<br />
aktif etmeniz gerekmektedir.<br />
<a href='yardim/cerezler.html' class='Tiklanabilir' target='_blank'>�erezlerimi nas�l aktif ederim?</a> linkine t�klayarak<br />
yard�m alabilirsiniz.
</div>
      </div>
      </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="PencereOdaListesi" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content" style="border:unset">
      <div class="modal-body" style="padding:5px;">
      <table style='width: 100%; height: 100%;background-color:white'><tr><td ><div>
		<table style='width: 100%; height: 100%;'><tr><td>
		<div class='FormBaslikOda FormBaslik FontB'>
			<div id='BaslikDiv' class='FormBaslikIc'>Oda Listesi</div>
			<div id='OdaKullGirisButon' class='OyunHand SabitSolUst5x5 btn btn-danger butonText'>&lt;&lt; Ana Sayfa</div>
		</div>
		</td></tr><tr><td>
		<div id='IcerikDiv' >&nbsp;</div>
		</td></tr><tr><td style='padding: 10px; height: 100%;'>
		<div id='OdaListeDiv'>&nbsp;</div>
		</td></tr>
		</table>
	</div></td></tr></table>
	 </div>
      </div>
  </div>
</div>

<div id='Mtr6587' class='Gizli OrtaFont Mtr7589'>
	<div class='FTarget DivOrtala'>
		<div class="FGenY50" style="padding:10px;cursor:pointer;border:1px;"><i class="bi bi-box-arrow-in-right css-icon"></i> Giri� Yap</div>
		<div class="FGenY50" style="padding:10px;background-color:gray;cursor:pointer;" id='KullGirisButonKayitOl'><i class="bi bi-person-fill-add css-icon"></i> Kay�t Ol</div>
		<div class='FFooter'>
		<form>
			<div id='icerik' class='FGenY Mtr145'>&nbsp;</div>
			<div style='clear: both;'></div>
		<div class='FGenY25 Mtr54Text'>Nick :</div>
		<div class='FGenY75Mr'>
		<div class="FGenY  fbox">
		<div style="float:left;width:100%">
		<input type="text" class="FGenY" placeholder='Kullan�c� Ad�n�z' name="KullGirisStr" id="KullGirisStr" value='' autocomplete='on'\>
			</div>
			</div>
			</div>
			<div style='clear: both;'></div>
			<div class='FGenY25 Mtr54Text'>�ifre :</div>
			<div class='FGenY75Mr'>
				<div class="FGenY fbox">
			<div style="float:left;width:95%">
			<input type="password" class="FGenY" placeholder='�ifreniz' name="KullGirisSifre" id="KullGirisSifre" value='' autocomplete='off'\>
			</div>
			<div style="float:left;width:5%">
			<span class="bi bi-eye-fill css-icon passeye"  style="cursor:pointer;" tooltip="�ifreyi G�ster"></span>
			<span class="bi bi-eye-slash-fill css-icon passeyes"  style="cursor:pointer;display:none;" tooltip="�ifreyi Gizle"></span>
			</div>
			</div>
			</div>
			<div class="FGenY75Mr Mtr54Text" style="display:none">
			<div class="fbox FGenY">
			<label>
				<input type="checkbox" id="BeniHatirla"  name="BeniHatirla"> <b>Beni Hat�rla</b></label></div>
				</div>
				
			<div style='clear: both;'></div>
			
			<div class='FGenY25 Mtr54Text'>G�venlik :</div>
			<div class='FGenY75Mr'>
				<div class="FGenY fbox">
				<div style="float:left;width:65%">
			<input type="number" class="FGenY" placeholder='G�venlik Kodu' name="KullGirisKod" id="KullGirisKod" value='' autocomplete='off'\>
			</div>
			<div style="float:left;width:30%">
			<div style='margin-right: 5px;' id='KullGirisDogrulaImg' class='Mtr24 Mtr987'>&nbsp;</div>
			</div>
			<div style="float:left;width:5%">
			<span class="bi bi-arrow-repeat css-icon" id='KullGirisButonDegis' tooltip="Kodu Yenile" style="cursor:pointer;"></span>
			</div>
			</div>
			</div>
			<div style='clear: both;'></div>
			<div  id='KullGirisButonGirisYap' class='FGenY FGenFr btn btn-success butonText' style="margin-top:10px"><i class="bi bi-box-arrow-in-right" ></i> Giri� Yap</div>
			<div  id="KullGirisButonFacebook"  class='FGenY FGenFr btn btn-primary butonText' style="margin-top:10px"><i class="bi bi-facebook" ></i> FaceBook Giri�i</div>
			<div  id='KullGirisButonMisafir' class='FGenY FGenFr btn btn-secondary butonText' style="margin-top:10px"><i class="bi bi-person-fill-slash" ></i> Misafir Giri�i</div>
			
		</form>
		</div>
	</div>
</div>
<div id='PencereKullUnuttum' class='Gizli OrtaFont Mtr7589'>
	<div class='FTarget DivOrtala'>
		<div id='baslik' class='FormBaslik FontB'>�ifremi Unuttum</div>
		<div style='clear: both;'></div>
		<div class='FFooter'>
		<form>
			<div id='icerik' class='FGenY Mtr145'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div class='FGenY33 Mtr54Text'>Nickiniz :</div>
			<div class='FGenY67Mr'>
				<input name='KullUnutStr' id='KullUnutStr' type='text' tabindex='1' class='OrtaFont FGenY Mtr54' placeholder='Kullan�c� Ad�n�z' value='' autocomplete='on'>
			</div>
			<div style='clear: both;'></div>
			<div class='FGenY33 Mtr54Text'>E-mailiniz :</div>
			<div class='FGenY67Mr'>
				<input name='KullUnutMail' id='KullUnutMail' type='text' tabindex='2' class='OrtaFont FGenY Mtr54' placeholder='E-mail Adresiniz' value='' autocomplete='on'>
			</div>
			<div style='clear: both;'></div>
			<div class='FGenY'>
				<div style='margin-right: 5px;' id='KullUnutButonDegis' class='IconKodDegis Mtr5654'>&nbsp;</div>
				<div style='margin-right: 5px;' id='KullUnutDogrulaImg' class='Mtr24 Mtr987'>&nbsp;</div>
				<div class='FGenYKod'>
					<input name='KullUnutKod' id='KullUnutKod' type='number' tabindex='3' class='IconKodDivH OrtaFont FGenY Mtr54' placeholder='Yandaki Kod' value='' pattern='[0-9]*' autocomplete='off'>
				</div>
			</div>
			<div style='clear: both;'></div>
			<div id='Mtr164' class='Mtr164'>
				<div tabindex='4' id='KullUnutButonGonder' class='FGenY btn btn-primary butonText'>�ifremi Yolla</div>
				<div style='clear: both;'></div>
				<div tabindex='5' id='KullUnutButonDon' class='FGenY butonSari butonText'>Giri� Sayfas�na D�n</div>
			</div>
		</form>
		</div>
	</div>
</div>
<div class="modal fade OrtaFont" id="hediyecark" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Hediye �ark�</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
     <div id='icerik' class='FGenY'>
         
<div id="wrapper">
            
        <div id="wheel">
            <div id="inner-wheel">
                <div class="sec"><span class="fa fa-bell-oj" style="transform: rotate(-90deg);top:33px;left:5px;color:#eaeaea;">1000</span></div>
                <div class="sec"><span class="fa fa-bell-oj" style="transform: rotate(-90deg);top:33px;left:5px;color:#eaeaea;">2000</span></div>
                <div class="sec"><span class="fa fa-bell-oj" style="transform: rotate(-90deg);top:33px;left:5px;color:#eaeaea;">10000</span></div>
                <div class="sec"><span class="fa fa-bell-oj" style="transform: rotate(-90deg);top:33px;left:5px;color:#eaeaea;">5000</span></div>
                <div class="sec"><span class="fa fa-bell-oj" style="transform: rotate(-90deg);top:33px;left:5px;color:#eaeaea;">3000</span></div>
                <div class="sec"><span class="fa fa-bell-oj" style="transform: rotate(-90deg);top:33px;left:5px;color:#eaeaea;">20000</span></div>
            </div>       
           
            <div id="spin">
                <div id="inner-spin"></div>
            </div>
              </div>
        
        
          <div id="puan_yeri"></div>
         
  </div>
</div>
      </div>
      </div>
  </div>
</div>
<div id='PencereKullKayit' class='Gizli OrtaFont Mtr7589' style="font-weight: bold;">
	<div class='FTarget DivOrtala'>
		<div class="FGenY50" style="padding:10px;cursor:pointer;border:1px;background-color:gray;" id="KullKayitButonDon"><i class="bi bi-box-arrow-in-right css-icon"></i> Giri� Yap</div>
		<div class="FGenY50" style="padding:10px;cursor:pointer;"><i class="bi bi-person-fill-add css-icon"></i> Kay�t Ol</div>
		<div class='FFooter'>
		<form>
			<div id='icerik' class='FGenY Mtr145'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div class='FGenY33 Mtr54Text'>Nick :</div>
			<div class='FGenY67Mr'>
				<div class="FGenY fbox">
				<div style="float:left;width:100%">
			<input type="text" class="FGenY" placeholder='Kullan�c� Ad�n�z' name="KullKayitStr" id="KullKayitStr" value="" autocomplete="on" \>
			</div>
			</div>
			</div>
			<div style='clear: both;'></div>
			<div class='FGenY33 Mtr54Text'>E-mail :</div>
			<div class='FGenY67Mr'>
				<div class="FGenY fbox">
				<div style="float:left;width:100%">
			<input type="text" class="FGenY" placeholder='Mail Adresiniz' name="KullKayitMail" id="KullKayitMail" value="" autocomplete="on" \>
			</div>
			</div>
			</div>
			<div style='clear: both;'></div>
			<div class='FGenY33 Mtr54Text'>�ifre :</div>
			<div class='FGenY67Mr'>
				<div class="FGenY fbox">
			<div style="float:left;width:95%">
			<input type="password" class="FGenY" placeholder='�ifreniz' name="KullKayitSifre" id="KullKayitSifre" value="" autocomplete="off" \>
			</div>
			<div style="float:left;width:5%">
			<span class="bi bi-eye-fill passeye css-icon"  style="cursor:pointer;" tooltip="�ifreyi G�ster"></span>
			<span class="bi bi-eye-slash-fill passeyes css-icon"  style="cursor:pointer;display:none;" tooltip="�ifreyi Gizle"></span>
			</div>
			</div>
			</div>
			<div style='clear: both;'></div>
			<div class='FGenY33 Mtr54Text'>�ifre Tekrar:</div>
			<div class='FGenY67Mr'>
				<div class="FGenY fbox">
			<div style="float:left;width:95%">
			<input type="password" class="FGenY" placeholder='�ifre (Tekrar)' name="KullKayitSifreTekrar" id="KullKayitSifreTekrar" value="" autocomplete="off" \>
			</div>
			<div style="float:left;width:5%">
			<span class="bi bi-eye-fill passeye css-icon"  style="cursor:pointer;" tooltip="�ifreyi G�ster"></span>
			<span class="bi bi-eye-slash-fill passeyes css-icon"  style="cursor:pointer;display:none;" tooltip="�ifreyi Gizle"></span>
			</div>
			</div>
			</div>
			<div style='clear: both;'></div>
			<div class='FGenY33 Mtr54Text'>�lke :</div>
			<div class='FGenY67Mr'>
			<div class="FGenY fbox">
				<select name='KullKayitUlke' id='KullKayitUlke' tabindex='7' class='OrtaFont FGenY Mtr54' style='width: 100%;'>&nbsp;</select>
			</div>
			</div>
			<div style='clear: both;'></div>
			<div class='FGenY33 Mtr54Text'>Cinsiyet :</div>
			<div class='FGenY67Mr'>
			<div class="FGenY fbox">
				<select name='KullKayitCins' id='KullKayitCins' tabindex='12' class='OrtaFont FGenY Mtr54'>
					<option value='0'>Cinsiyet</option>
					<option value='1'>Bay</option>
					<option value='2'>Bayan</option>
				</select>
				</div>
			</div>
			<div style='clear: both;'></div>
			<div class='FGenY33 Mtr54Text'>G�venlik :</div>
			<div class='FGenY67Mr'>
				<div class="FGenY fbox">
				<div style="float:left;width:65%">
			<input type="number" class="FGenY" placeholder='G�venlik Kodu' name="KullKayitKod" id="KullKayitKod" value='' autocomplete='off'\>
			</div>
			<div style="float:left;width:30%">
			<div style='margin-right: 5px;' id='KullKayitDogrulaImg' class='Mtr24 Mtr987'>&nbsp;</div>
			</div>
			<div style="float:left;width:5%">
			<span class="bi bi-arrow-repeat css-icon" id='KullKayitButonDegis' tooltip="Kodu Yenile" style="cursor:pointer;"></span>
			</div>
			</div>
			</div>
			<div style='clear: both;'></div>
			<div  id='KullKayitButonKaydet' class='FGenY FGenFr btn btn-danger butonText' style="margin-top:10px"><i class="bi bi-person-fill-add css-icon" ></i> Kaydet</div>
			</div>
		</form>
		</div>
	</div>
</div>
<div id='PencereFacebookNick' class='Gizli OrtaFont Mtr7589'>
	<div class='FTarget FTargetFaceNick DivOrtala'>
		<div id='baslik' class='FormBaslik FontB'>Nick Belirleyici</div>
		<div style='clear: both;'></div>
		<div class='FFooter'>
		<form>
			<div id='icerik' class='FGenY Mtr145'>Oyunda g�r�necek rumuzunuzu belirtiniz.<br>
			* Not : Bu rumuzu belirledikten sonra de�i�tiremeyeceksiniz.</div>
			<div style='clear: both;'></div>
			<div class='FGenY'>
				<input name='KullNickKaydetStr' id='KullNickKaydetStr' type='text' tabindex='1' class='OrtaFont FGenY Mtr54' placeholder='Kullan�c� Ad�n�z' value='' autocomplete='on'>
			</div>
			<div style='clear: both;'></div>
			<div id='Mtr164' class='Mtr164'>
			<div tabindex='4' id='KullFaceNickKaydetButon' class='FGenY FGenFr btn btn-primary butonText'>Nickimi Onayla</div>
			</div>
		</form>
		</div>
	</div>

</div>
<div id='PencereAna' class='Gizli OrtaFont'>
	<div id='AnaUstPanel' class='AnaUstPanel' style="min-height:60px;">
	<div class="drop">
		<div class='btn btn-dark dropdown-toggle AnaUstPanelHG FontHG butonSalonUstPanel OrtaFont dropdown-toggle px-1 py-0'>
			<div id='AnaAvatarDiv' class='AnaAvatarDiv'>
			    <div id="AnaAvatarDurumDiv" class="AnaAvatarDurumDiv IconST"></div>
				<img id='AnaAvatarImg' src='res/avatardef.png' />
				<div id='AnaAvatarDivAsagiOk' class="AnaAvatarDivAsagiOk">&nbsp;</div>
				<div class="AnaUstPanelButonOkAlt">&nbsp;</div>
			</div>
			<div id='AnaUstBildirimDlgAlt' class='AnaUstOrtakDlgAlt Gizli' style="top:100px;">
			<div class='AnaUstYaziDv'>
				<div id='AnaUstBildirimDlgBos' class='OrtaFont'>Herhangi Bir Bildirim Bulunamad�</div>
				<div id='AnaUstBildirimDlgDivDis' class='OrtaFont  Gizli'>
					<div id='AnaUstBildirimDlgDivTmzl' class='butonYesil butonText'>Bildirimleri Temizle</div>
					<div style='clear: both;'></div>
					<div id='AnaUstBildirimDlgIcerik'></div>
				</div>
			</div>
		</div>
		
			<div id='AnaUstHGExt' class='AnaUstHGExt PanelAktifButon MobilGizle'>
					<div id='AnaNickDiv'>&nbsp;</div>
					<div style='clear: both;'></div>
					<div id='AnaPingDiv' class=" FontHG">&nbsp;</div>
				</div>
		</div>
		</div>
				<div class="DivOrtala AnaUstPanelButonDis" >
		<button id='AnaButonSalonlar' class="DivOrtala  OrtaFont btn btn-danger">
		<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" class="bi bi-arrow-left" viewBox="0 0 16 16">
  <path fill-rule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"/>
</svg>
		</button>
		</div>
		<div class="DivOrtala dropdown drop AnaUstPanelButonDis" >
		<button class="DivOrtala OrtaFont btn btn-secondary" type="button" id="Amenu" data-target="dropdownnotifyButton" data-toggle="dropdown" aria-expanded="false">
		<i class="bi bi-grid-fill"></i><span class="MobilGizle"> Men� </span>
		<div class='AnaUstPanelButonOkAlt' style="position:absolute !important">&nbsp;</div>
		</button>
		 </div>
		<div class="DivOrtala AnaUstPanelButonDis" >
		<button class="DivOrtala  OrtaFont btn btn-secondary" id='AnaButonBildirimler'>
		<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" class="bi bi-bell-fill" viewBox="0 0 16 16">
  <path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2m.995-14.901a1 1 0 1 0-1.99 0A5 5 0 0 0 3 6c0 1.098-.5 6-2 7h14c-1.5-1-2-5.902-2-7 0-2.42-1.72-4.44-4.005-4.901"/>
</svg>
<div class='AnaUstPanelButonOkAlt' style="position:absolute !important">&nbsp;</div>
				<div id="AnaButonBildirimlerYV"></div>
		</button>
		</div>
		
<div class="DivOrtala AnaUstPanelButonDis" >
		<button class="DivOrtala OrtaFont btn btn-secondary" id='AnaButonGenislet'>
		<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" class="bi bi-arrows-fullscreen" viewBox="0 0 16 16" id="tekran">
  <path fill-rule="evenodd" d="M5.828 10.172a.5.5 0 0 0-.707 0l-4.096 4.096V11.5a.5.5 0 0 0-1 0v3.975a.5.5 0 0 0 .5.5H4.5a.5.5 0 0 0 0-1H1.732l4.096-4.096a.5.5 0 0 0 0-.707m4.344 0a.5.5 0 0 1 .707 0l4.096 4.096V11.5a.5.5 0 1 1 1 0v3.975a.5.5 0 0 1-.5.5H11.5a.5.5 0 0 1 0-1h2.768l-4.096-4.096a.5.5 0 0 1 0-.707m0-4.344a.5.5 0 0 0 .707 0l4.096-4.096V4.5a.5.5 0 1 0 1 0V.525a.5.5 0 0 0-.5-.5H11.5a.5.5 0 0 0 0 1h2.768l-4.096 4.096a.5.5 0 0 0 0 .707m-4.344 0a.5.5 0 0 1-.707 0L1.025 1.732V4.5a.5.5 0 0 1-1 0V.525a.5.5 0 0 1 .5-.5H4.5a.5.5 0 0 1 0 1H1.732l4.096 4.096a.5.5 0 0 1 0 .707"/>
</svg>
		</div>		
       
	   <div class="DivOrtala AnaUstPanelButonDis" >
		<div id="AnaToplamDiv" class="DivOrtala">0</div>
		</div>	
	   
	   
	  <div class="DivOrtala" style="float:right;"> 
	   <div id="AnaUstPanelExtButon" class="OrtaFont btn btn-danger">
				<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" class="bi bi-boombox" viewBox="0 0 16 16">
  <path d="M2.5 5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1m2 0a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1m7.5-.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0m1.5.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1m-7-1a.5.5 0 0 0 0 1h3a.5.5 0 0 0 0-1zm5.5 6.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0"/>
  <path d="M11.5 13a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5m0-1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3M5 10.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0"/>
  <path d="M7 10.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0m-1 0a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0"/>
  <path d="M14 0a.5.5 0 0 1 .5.5V2h.5a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h12.5V.5A.5.5 0 0 1 14 0M1 3v3h14V3zm14 4H1v7h14z"/>
</svg>
				<div class="AnaUstPanelButonOkAlt" style="display: none;">&nbsp;</div>
			</div>	
			</div>
	<div id='AnaUstPanelExt' class='AnaUstPanelExt MobilGizle'>
	
	<div class="DivOrtala" style="float:right;margin-right:10px;padding-right:10px;border:1px solid #0d6efd;background-color:#272727;height:55px;overflow:hidden;text-overflow:elipsis;width:125px;" id="RadioPlayer">
	<div style="position: relative;height:30px;top: -6px;">
<button id="baslat" type="button" class="btn px-1"><svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" fill="currentColor" class="bi bi-play-fill" viewBox="0 0 16 16" style="color:#0d6efd;">
  <path d="m11.596 8.697-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393"/>
</svg></button>	
<button id="durdur" type="button" class="btn px-1" style="display:none;"><svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" fill="currentColor" class="bi bi-stop-fill" viewBox="0 0 16 16" style="color:#dc3545;">
  <path d="M5 3.5h6A1.5 1.5 0 0 1 12.5 5v6a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 11V5A1.5 1.5 0 0 1 5 3.5"/>
</svg></button>	
<input type="range" class="form-range" id="seskontrol" style="width:65px;" min="0" max="100" value="100">			
</div>
<div style="height:25px;" >
<div class="FontK" style="left:4px;position:relative;" id="radio_song_title">Radyo �alm�yor...</div>
</div>

	</div>
	
	<div class="DivOrtala" style="float:right;margin-right:10px;">
<button type="button" class="OrtaFont btn btn-secondary px-1" id="IstekYap">�stek Yap</button>		
			
	</div>
	<div class="DivOrtala" style="float:right;margin-right:10px;">
<button type="button" class="Gizli OrtaFont btn btn-success px-1" id="IstekPanel">DJ Paneli</button>		
			
	</div>
	
	</div>
	
	
		</div>
	
	<div id='AnaTabPanel' class='AnaTabPanel' style="height:40px;">
		<div class='tabEksi'>
			<div id='AnaTabButonEksi' class='tabButonEksi tabButonOrtakAE'><div><i class="bi bi-chevron-left"></i></div></div>
		</div>
		<div class='tabArti'>
			<div id='AnaTabButonArti' class='tabButonArti tabButonOrtakAE'><div><i class="bi bi-chevron-right"></i></div></div>
		</div>
		<div class='tabAna'>
			<div id='AnaTablarScroll'>
				<div id='AnaTablar' class='AnaTablarGrup'><div id='TabKlavuz0' class='Gizli'></div><div id='TabKlavuz1' class='Gizli'></div><div id='TabKlavuz2' class='Gizli'></div><div id='TabKlavuz3' class='Gizli'></div><div id='TabKlavuz4' class='Gizli'></div></div>
			</div>
		</div>
	</div>
	<div id='AnaAltPanel' class='AnaAltPanel'>
		<div id='AnaTabicerik'>&nbsp;</div>
	</div>
</div>
<div id='IskeletSmileyIcon' class='Gizli OrtaFont SmileyClassIc IconO'>
	<div id='IconImg'  alt='' class='IconO' ></div>
</div>
<div id='IskeletIsmarlaIcon' class='Gizli OrtaFont IsmarlaClassIc IconB'>
	<img id='IconImg' src='' alt=''  />
</div>
<div id='IskeletTekilOda' class='Gizli OrtaFont OdaTekil'>
	<div id='OdaPort' style='display: none;'>&nbsp;</div>
	<div id='OdaTip' style='display: none;'>&nbsp;</div>
	<div id='ClearBoth' style='display: none;'>&nbsp;</div>
	<div id='OdaIcerik'><span id='OdaAd'>&nbsp;</span> (<span id='OdaSayi'>&nbsp;</span>/<span id='OdaMax'>&nbsp;</span>) (GP : <span id='OdaPuan'>&nbsp;</span>)</div> 
</div>
<div id='IskeletTekilOdaBaslik' class='Gizli FontB OdaBaslik'>
	<div id='BaslikIcerik'>&nbsp;</div> 
</div>
<div id='IskeletOzel' class='Gizli OrtaFont' style='float: left; height: 100%; width: 100%;'>
	<div class='YaziAlaniOzel'>
		<div class='OzelSolAna'>
			<div class='OzelMesajContainer OrtaFont'>
				<div id='OzelYaziAlani' class='OzelArkaPanelYaziGorun'>
					<label class='SabitSagUst Hand'><input name='OzelScrollKaydir' id='OzelScrollKaydir' type='checkbox' class='OrtaFont' value='1'>Kayd�r</label>
					<div id='OzelYaziTahtasi' class='Mtr172'></div>
					<div id='YaziKutusuOzel' class='YaziKutusuGenel'>
						<div id='GulNesneDiv' class='Gizli SabitSagAlt SmileyClass'>&nbsp;</div>
						<div id='IsmarlaNesneDiv' class='Gizli SabitSagAlt SmileyClass'>&nbsp;</div>
						<div class='FormAyarLbl FGenX OrtaFont'>
							<div id='SalonNicklerSolButonDiv' class='btn btn-primary IconYaziB butonIcon Gizli'>&nbsp;</div>
							<div id='TemizleButonDiv' class='btn btn-primary IconYaziB butonIcon'>&nbsp;</div>
							<div id='IsmarlaButonDiv' class='btn btn-primary IconYaziB butonIcon'>&nbsp;</div>
								<div id='ResuploadDiv' class='btn btn-primary IconYaziB butonIcon'>&nbsp;</div>
							<div id='GulButonDiv' class='btn btn-primary IconYaziB butonIcon'>&nbsp;</div>
							<div id='GonderButonDiv' class='btn btn-danger IconYaziB butonIcon'>&nbsp;</div>
							<div class='FGenXIc IconYaziTp'>
								<div id='GonderButonMobilDiv' class='butonMobilGonder btn btn-danger OrtaFont butonText'><table><tr><td>G�nder</td></tr></table></div>
								<form>
								<input type='text' id='OzelYaziInp' name='OzelYaziInp' class='Mtr23974 Mtr562 FGenY Mtr54 OrtaFont' autocomplete='off'>
								</form>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	<div class='OzelSagAna'>
			<div class='OzelProfil OrtaFont'>
								<div id='OzelProfilKisim1'>
					<div class='OzelAvatarImgDiv'>
						<img id='OzelAvatarImg' class="OzelAvatarImg" src='res/avatardef.png' />
						<div id="OzelAvatarDurumDiv" class="IconOI OrtaFont"></div>
						</div>
					<div id='OzelAwayDiv' class='Gizli'>&nbsp;</div>
					<div style='text-align: center; padding-top: 5px; padding-bottom: 5px; border-top: 2px solid black; border-bottom: 2px solid black;'>
							<div id='OzelEngelButon' tooltip="Engelle" class='btn btn-danger butonText' style='margin: auto; margin-left: 2px;margin-top:2px'><i class="bi bi-ban"></i></div>
						<div id='OzelEngelListeButon' tooltip="Engel Listesi" class='btn btn-danger butonText' style='margin: auto; margin-left: 2px;margin-top:2px'><i class="bi bi-list-ul"></i></div>
						<div id='OzelArkadasEkleButon' tooltip="Arkada� Ekle" class='btn btn-danger butonText' style='margin: auto; margin-left: 2px;margin-top:2px'><i class="bi bi-person-add"></i></div>
						<div id='OzelArkadasCikarButon' tooltip="Arkada� ��kar" class='Gizli btn btn-success butonText' style='margin: auto; margin-left: 2px;margin-top:2px'><i class="bi bi-person-dash"></i></div>
						<div id='OzelArkadasListeButon' tooltip="Arkada� Listesi" class='btn btn-danger butonText' style='margin: auto; margin-left: 2px;margin-top:2px'><i class="bi bi-person-lines-fill"></i></div>
						<div id='OzelSikayetButon' tooltip="�ikayet Et" class='btn btn-danger butonText' style='margin: auto; margin-left: 2px;margin-top:2px'><i class="bi bi-exclamation-triangle"></i></div>
						<div style="border-top: 2px solid black;margin-top:5px;">
						<div id='OzelProfilButon' tooltip="Profil Bilgileri" class='btn btn-danger butonText' style='width:100%;margin-top:6px;'>Profil</div>
				</div>
				</div>
				</div>
				<div id='OzelProfilKisim2' class='MobilGizle'>
					<table id='OzelAvatarDiv' class='OrtaFont' style='vertical-align: top; width: 100%; height: 100%; margin-top: 10px;'>
						<tr>
						<td style='text-align: left;'>
							<div id='OzelIsimDiv'>Ad</div><div style='clear: both;'></div>
							<div id='OzelPuanDiv'>Puan</div><div style='clear: both;'></div>
							<div id='OzelYetkiDiv'>Yetki</div><div style='clear: both;'></div>
							<div id='OzelUlkeDiv'>�lke</div><div style='clear: both;'></div>
							<div id='OzelCinsDiv'>Cinsiyeti</div><div style='clear: both;'></div>
							<div id='OzelUyeTarihDiv'>�yelik Tar</div><div style='clear: both;'></div>
							<div id='OzelIpAdresDiv'>IP Adresi</div><div style='clear: both;'></div>
							<div id='OzelOyunOyDiv'>Oynad��� Oyun</div><div style='clear: both;'></div>
							<div id='OzelOyunKazanDiv'>Kazand��� Oyun</div><div style='clear: both;'></div>
							<div id='OzelOyunKaybetDiv'>Kaybetti�i Oyun</div><div style='clear: both;'></div>
							<div id='OzelOyunYuzdeDiv'>Kaz. Y�zdesi</div><div style='clear: both;'></div>
						</td>
						<td style='text-align: left;'>
							<div id='OzelIsimStr'>&nbsp;</div><div style='clear: both;'></div>
							<div id='OzelPuanStr'>&nbsp;</div><div style='clear: both;'></div>
							<div id='OzelYetkiStr'>&nbsp;</div><div style='clear: both;'></div>
							<div id='OzelUlkeStr'>&nbsp;</div><div style='clear: both;'></div>
							<div id='OzelCinsStr'>&nbsp;</div><div style='clear: both;'></div>
							<div id='OzelUyeTarihStr'>&nbsp;</div><div style='clear: both;'></div>
							<div id='OzelIpAdresStr'>&nbsp;</div><div style='clear: both;'></div>
							<div id='OzelOyunOyStr'>&nbsp;</div><div style='clear: both;'></div>
							<div id='OzelOyunKazanStr'>&nbsp;</div><div style='clear: both;'></div>
							<div id='OzelOyunKaybetStr'>&nbsp;</div><div style='clear: both;'></div>
							<div id='OzelOyunYuzdeStr'>&nbsp;</div><div style='clear: both;'></div>
						</td>
						</tr>
					</table>
				</div>
			</div>
		</div>
	</div>
</div>

<div id='IskeletSalonNickListe' class='Gizli SalonNickListeAnaSec SalonNickListeTekil OrtaFont'>
	<div id='SalonNickListeNickDiv' style='display: none;'>&nbsp;</div>
	<div class='SalonNickListeAvatar'><div id='SalonNickListeImg' ></div></div>
	<div id="SalonNickListeOnlDurum" class="IconNLD"></div>
	<div id="SalonNickListeRozetDiv" class="IconNLD"></div>
	<table class='SalonNickListeAna SalonNickListeText'><tr><td class='NSatir1'>
		<div id='SalonNickListeIconDiv'>
			<img id='SalonNickListeIconOpImg' src='' class='Gizli SalonNickListeIconOrtak IconNL' />
			<img id='SalonNickListeIconImg' src='' class='SalonNickListeIconOrtak IconNL' />
		</div>
		<div id='SalonNickListeNickStr' class='SalonNickListeNickStr'>&nbsp;</div>
	</td></tr>
	<tr><td class='NSatir2'>
		<div id='SalonNickListeSusDiv'>
			<img id='SalonNickListeSusImg' src='' class='SalonNickListeIconOrtak IconNL' />
		</div><div id='SalonNickListePlatDiv'>
			<img id='SalonNickListePlatImg' src='' class='SalonNickListeIconOrtak IconNL' />
		</div><div id='SalonNickListeIzleDiv'>
			<img id='SalonNickListeIzleImg' src='' class='Gizli SalonNickListeIconOrtak IconNL' />
		<div id='SalonNickListePuanStr' class='FontK'>&nbsp;</div><div id='SalonNickListeMasaDiv'>
			<img id='SalonNickListeMasaImg' src='' class='SalonNickListeIconOrtak IconNL' />
		</div><div id='SalonNickListeMasaStr' class='FontK'>&nbsp;</div>
	</td></tr>
	</table>
</div>
<div id='IskeletAdmin' class='Gizli' style='float: left; height: 100%; width: 100%;'>
	<div class='AdminPencere'>
		<div id='AdminUstKisim' class="OrtaFont">&nbsp;</div>
		<div id='AdminAltKisim' class="OrtaFont">&nbsp;</div>
	</div>
</div>
<div id='IskeletAdminLog' class='Gizli' style='float: left; height: 100%; width: 100%;'>
	<div class='AdminLogPencere'>
		<div id='AdminLogUstKisim'>&nbsp;</div>
		<div id='AdminLogAltKisim'>&nbsp;</div>
	</div>
</div>

<div id='IskeletSalon' class='Gizli OrtaFont' style='float: left; height: 100%; width: 100%;'>
	<div id='SalonSolAna' class='SalonSolAna'>
		<div id='SalonUstMenu' class='SalonUstMenu'>
			<div class='FormAyarLbl FGenX OrtaFont'>
				<div  id='SalonMasaYeniButonDiv' class='butonMasaFiltreOrtak btn btn-danger butonText OrtaFont py-1'><i class="bi bi-plus-lg MobilGizle"></i> <span class="MobilGizle">Yeni Masa</span></div>
		<div id="MasaRozetFiltre" class="masa-rozet-filtreleri OrtaFont" role="group" aria-label="Masa turu ve modu filtresi">
            <span class="masa-rozet-filtre-baslik">MASALAR</span>
            <button type="button" class="masa-filtre-btn is-active" data-rozet-filtre="ALL" aria-pressed="true">T�m�</button>
            <button type="button" class="masa-filtre-btn masa-filtre-okey" data-rozet-filtre="OKY" aria-pressed="false"><span class="masa-filtre-isaret">7</span> Okey</button>
            <button type="button" class="masa-filtre-btn masa-filtre-batak" data-rozet-filtre="BTK" aria-pressed="false"><span class="masa-filtre-isaret masa-filtre-maca" aria-hidden="true">&#9824;</span> Batak</button>
            <button type="button" class="masa-filtre-btn masa-filtre-101" data-rozet-filtre="101" aria-pressed="false" style="display:none"><span class="masa-filtre-isaret">101</span> 101</button>
            <button type="button" class="masa-filtre-btn masa-filtre-pisti" data-rozet-filtre="PST" aria-pressed="false" style="display:none"><span class="masa-filtre-isaret">&#9827;</span> Pi&#351;ti</button>
            <button type="button" class="masa-filtre-btn masa-filtre-hizli" data-rozet-filtre="FAST" aria-pressed="false"><span class="masa-filtre-isaret">&#9889;</span> H�zl�</button>
            <button type="button" class="masa-filtre-btn masa-filtre-yavas" data-rozet-filtre="SLOW" aria-pressed="false"><span class="masa-filtre-isaret" aria-hidden="true">&#9719;</span> Yava�</button>
            <button type="button" class="masa-filtre-btn masa-filtre-duello" data-rozet-filtre="DUEL" aria-pressed="false"><span class="masa-filtre-isaret">&#9876;</span> D�ello</button>
        </div>
				<div id='SalonYukariButonDiv' class='butonMasaFiltreOrtak btn btn-secondary butonText OrtaFont py-1'>
					<i class="bi bi-chevron-double-up"></i>
				</div>
				<div id='SalonAsagiButonDiv' class='butonMasaFiltreOrtak btn btn-secondary butonText OrtaFont py-1'>
					<i class="bi bi-chevron-double-down"></i>
				</div>				
				<div class='SalonMasaFiltreDiv FGenXIc IconYaziTp'>
					<div id='SalonMasaFiltreMobilDiv' class='butonMobilGonder butonYesil OrtaFont butonText'><table><tr><td>Tamam</td></tr></table></div>
						</div>
							</div>
		</div>

		<div id='SalonOrtaKisim' class='SalonOrtaKisim OrtaFont'>
			<div id='SalonMasaContainer'>
				<div id='Yukleniyor' class='Gizli YukleniyorOL FontB'>Masalar Y�kleniyor...<br>L�tfen Bekleyiniz...<br><img src='res/bekle.gif' /></div>
				<div id='SalonMasalar'></div>
			</div>
			<div id='SalonMesajContainer' class='SalonMesajContainer'>
				<div id='SalonYaziAlani' class='SalonArkaPanelYaziGorun'>
					<div id='SalonOdaTopicDiv' class='FormAyarLbl FGenX' style="height:35px;">
					<div id='SalonOdaTopicSabit' class='OrtaFont SalonOdaTopicSabit IconTopicH'>
					<div class="IconTopicH">&nbsp;&nbsp;</div></div>
					<div class='OrtaFont SalonScrollIslev'>
<div id='TemizleButonDiv' class='btn btn-light' style="width:30px;height:30px;">&nbsp;</div>						
					<label class='Hand'><input name='SalonScrollKaydir' id='SalonScrollKaydir' type='checkbox' class='IconTopicH OrtaFont' value='1'>Kayd�r</label>
					</div>
<div id='SalonOdaTopic' class='OrtaFont'>Oyuna ba�lan�l�yor...</div>
					</div>
					<div id='SalonYaziTahtasi' class='Mtr172 IconYaziHHgT'></div>
					<img id='SalonOdaLogosu' class='Gizli'>
				</div>
			</div>
		</div>
		<div id='YaziKutusuSalon' class='YaziKutusuGenel'>
		<div id='GulNesneDiv' class='Gizli OrtaFont SabitSagAlt SmileyClass'>&nbsp;</div>
			<div id='IsmarlaNesneDiv' class='Gizli OrtaFont SabitSagAlt SmileyClass'>&nbsp;</div>
			<div class='FormAyarLbl FGenX OrtaFont'>
				<div id='SalonNicklerSolButonDiv' class='btn btn-primary IconYaziB butonIcon Gizli'>&nbsp;</div>
				<div id='IsmarlaButonDiv' class='btn btn-primary IconYaziB butonIcon'>&nbsp;</div>
				<div id='ResuploadDiv' class='btn btn-primary IconYaziB butonIcon'>&nbsp;</div>
				<div id='GulButonDiv' class='btn btn-primary IconYaziB butonIcon'>&nbsp;</div>
				<div id='NickTabButonDiv' class='btn btn-primary IconYaziB butonIcon'>&nbsp;</div>
				<div id='GonderButonDiv' class='btn btn-danger IconYaziB butonIcon'>&nbsp;</div>
				<div class='FGenXIc IconYaziTp'>
					<div id='GonderButonMobilDiv' class='butonMobilGonder btn btn-danger OrtaFont butonText'><table><tr><td>G�nder</td></tr></table></div>
					<form>
					<input type='text' id='SalonYaziInp' name='SalonYaziInp' class='Mtr23974 Mtr562 FGenY OrtaFont' autocomplete='off'>
				</form>
				</div>
			</div>
		</div>
	</div>
	<div id='SalonSagAna' class='SalonSagAna'>
		<div id="SalonListeButonAlani" class="FormAyarLbl FGenY">
			<div id="SalonListeRumuzlarButonDis" class="btn btn-secondary FGenY34 OrtaFont SalonListeAktifButon py-0 px-1 aktif">
			<div id="SalonListeRumuzlarButon" class="IconYazi butonIcon OrtaFont py-0 px-0" style="background-image: url(res/oyun/lobi_kisi_buton_rumuzlar.png); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div>
			</div>
			
			<div id="SalonListeArkadasButonDis" class="btn btn-secondary FGenY33 OrtaFont py-0 px-1">
			<div id="SalonListeArkadasButon" class="IconYazi butonIcon OrtaFont" style="background-image: url(res/oyun/lobi_kisi_buton_arkadaslar.png); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div>
			<div id="Mtr9874" class="FontK">0</div></div>
			
			<div id="SalonListeAramaButonDis" class="btn btn-secondary FGenY33 OrtaFont py-0 px-1">
			<div id="SalonListeAramaButon" class="IconYazi butonIcon OrtaFont" style="background-image: url(res/oyun/lobi_kisi_buton_ara.png); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div>
			</div>
		</div>
		<div style='clear: both;'></div>
		<div id='SalonFiltreAlani' class='FormAyarLbl FGenX Gizli'>
			<div id='SalonFiltreSfrButonDiv' class='btn btn-primary IconYazi butonIcon OrtaFont' style='float: right; margin-left: 2px;'>&nbsp;</div>
			<div class='FGenXIc IconYaziTp'>
				<div id='SalonFiltreSfrMobilDiv' class='butonMobilGonder butonYesil OrtaFont butonText'><table><tr><td>Tamam</td></tr></table></div>
				<form><input type='text' id='SalonFiltreInp' name='SalonFiltreInp' class='FGenY InpFiltrele Mtr54 OrtaFont' autocomplete='off'></form>
			</div>
		</div>
		<div style='clear: both;'></div>
		
		<div id='SalonNickContainer'>
		
			<div id='Yukleniyor' class='Gizli YukleniyorOL FontB'>Oyuncu Listesi Y�kleniyor...<br>L�tfen Bekleyiniz...<br><img src='res/bekle.gif' /></div>
			<div id='SalonNickler'></div>
		</div>
<div id='SalonNicklerSagButonDiv' class='btn btn-primary IconYaziB butonIcon Gizli'>&nbsp;</div>
</div>
</div>

<div id='IskeletTabButon' class='Gizli OrtaFont tabButon tabButonOrtak'>
<div id='TabIDDiv' style='display: none;'>&nbsp;</div>
<div id='TabBaslik'>&nbsp;</div><div id='TabKapatDiv' class='tabKapat btn-close btn-close-white'></div>
</div>
<!-- OKEY MASA VE OYUN SABLONLARI: frame.oyun.php -->
<!-- !!! OKEY !!! -->
<div id='IskeletSalonMasaOkeyListe' class='Gizli Mtr62Tekil OrtaFont'>
<div class="Mtr6m Gizli" id="Mtr6m"><div class="Mtr62mc FontK" id="Mtr62mc"></div></div>
<div style="height:100%" id="Mtr62mcs">
<div id='Mtr62NoDiv' style='display: none;'>&nbsp;</div>
<div class='Mtr621 FontK'>

	<div id='Mtr62BilgiMasaNoStr' class='FontML'>Masa # : ...</div>
	<div id="Mtr62BilgiOzelIcon" class="IconMLI Gizli"></div>
		<table id='SalonMasaUstDiv'><tr><td>
			<div id='SalonMasaUstNick' class='Gizli Mtr62Nick FontK'>
				<img id='SalonMasaUstNickImg' src='' border='0' class='IconML'>
				<div id='SalonMasaUstNickID'>&nbsp;</div>
			</div>
			<div id='SalonMasaUstButon' class='SalonOynaOrtak butonText FontK'>Oyna</div>
		</td></tr></table>
		<table class='Mtr62OrtaDiv'><tr>
			<td id='SalonMasaSolDiv'>
				<div id='SalonMasaSolNick' class='Gizli Mtr62Nick FontK'>
					<img id='SalonMasaSolNickImg' src='' border='0' class='IconML'>
					<div id='SalonMasaSolNickID'>&nbsp;</div>
				</div>
				<div id='SalonMasaSolButon' class='SalonOynaOrtak butonText FontK'>Oyna</div>
			</td><td class='Mtr62IzleDiv'>
				<div id='Mtr62IzleButon' class='butonMavi IconO butonIcon'>
					<div style='width: 100%; height: 100%;'>&nbsp;</div>
				</div>
			</td><td id='SalonMasaSagDiv'>
				<div id='SalonMasaSagNick' class='Gizli Mtr62Nick FontK'>
					<img id='SalonMasaSagNickImg' src='' border='0' class='IconML'>
					<div id='SalonMasaSagNickID'>&nbsp;</div>
				</div>
				<div id='SalonMasaSagButon' class='SalonOynaOrtak butonText FontK'>Oyna</div>
		</td></tr></table>
		<table id='SalonMasaAltDiv'><tr><td>
			<div class='SalonMasaAlt'>
				<div id='SalonMasaAltNick' class='Gizli Mtr62Nick FontK'>
					<img id='SalonMasaAltNickImg' src='' border='0' class='IconML'>
					<div id='SalonMasaAltNickID'>&nbsp;</div>
				</div>
				<div id='SalonMasaAltButon' class='SalonOynaOrtak butonText FontK'>Oyna</div>
			</div>
		</td></tr></table>
	</div>
	<div class='Mtr622'>
		<div class='masa-rozet-grup' aria-label='Masa oyun turu ve modlari'></div>
		<span class='tek-lobi-oyun-etiketi tek-lobi-okey'>Okey</span>
	<div id='Mtr62BilgiIconDiv' class='FontML'>
	<div id='Mtr62BilgiIconDuello' class='Gizli Mtr62BilgiIconDuello IconML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiIconOzel' class='Gizli Mtr62BilgiIconOzel IconML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiIconSifre' class='Gizli Mtr62BilgiIconSifre IconML'>&nbsp;</div>
			<div id='Mtr62BilgiIconSpeed' class='Gizli Mtr62BilgiIconSpeed IconML'>&nbsp;</div>
		</div>
		<div class='Mtr62BilgiDiv'>
			<div id='Mtr62BilgiD' class='Mtr62Bilgi FontML'></div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiPuan' class='Mtr62Bilgi FontML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiDuello' class='Mtr62Bilgi FontML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='SalonMasaOkeyListeSpeed' class='Mtr62Bilgi FontML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='SalonMasaOkeyListeGosterge' class='Mtr62Bilgi FontML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='SalonMasaOkeyListeRenk' class='Mtr62Bilgi FontML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='SalonMasaOkeyListeEs' class='Mtr62Bilgi FontML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiSohbet' class='Mtr62Bilgi FontML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiIzlyc' class='Mtr62Bilgi FontML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiIzlycSayi' class='Mtr62Bilgi FontML'>�zleyiciler : ...</div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiDurum' class='Mtr62Bilgi FontML'>Durum : ...</div>
		</div>
	</div>
	</div>
</div>
<div id='IskeletMasaOkey' class='Gizli OrtaFont' style='float: left; height: 100%; width: 100%;'>
	<div id='MasaIcerikDiv'>
				<div id='MasaPanelSol' class='Mtr251 FontK'>
			<div id='Mtr251Info' class='Mtr251Info FontK zIndex10 MobilGizle'>
				<div id='MasaAyarlarDiv'></div>
				<div style='clear: both;'></div>
				<div id='MasaAyarlarDiv2'></div>
			</div>
			<div id='MasaButonMobilInfo' class='GizliPC zIndex10 butonYesil btn butonIcon' style='margin-bottom: 3px;'>
				<i class="bi bi-info-lg"></i>
				<div class='MobilButonOkSag zIndex10'>&nbsp;</div>
				<div class='MobilButonOkAlt zIndex10'>&nbsp;</div>
			</div>
			</div>
		<div id='MasaPanelSag' class='Mtr251Btn FontK'>
			<div id='MasaMobilIzlSohbet' class='MasaMobilSohbetIzl MasaMobilSohbet FontK Gizli GizliPC'>&nbsp;</div>
			<div id='MasaButonBaslat' class='butonKirmizi butonMasaSag btn butonIcon MasaButonOynanmiyor'><i class="bi bi-play"></i></div>	
			<div style='clear: both;' class='GizliMobilD'></div>
		<div id="MasaOkeyButonDavet" class="butonYesil butonMasaSag btn butonIcon DavetEt"><i class="bi bi-person-add"></i></div>
			<div style='clear: both;' class='GizliMobilD'></div>
			<div id='MasaButonExtPanel' class='GizliPC GizliMobilD2 butonKirmizi butonMasaSag btn butonIcon'>
				<i class="bi bi-boombox"></i>
				<div class='MobilButonOkSol zIndex10'>&nbsp;</div>
			</div>
			<div style='clear: both;' class='GizliPC GizliMobilD'></div>
			<div class='MobilButonGoster'>
				<div id='MasaButonMobilMesajlar' class='butonMasaSag butonYesil btn butonIcon'>
					<i class="bi bi-chat-fill"></i>
					<div class='MobilButonOkSol zIndex10'>&nbsp;</div>
					<div class='MobilButonOkAlt zIndex10'>&nbsp;</div>
				</div>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonMobilNickler' class='butonMasaSag butonYesil btn butonIcon'>
					<i class="bi bi-people-fill"></i>
					<div class='MobilButonOkSol zIndex10'>&nbsp;</div>
					<div class='MobilButonOkAlt zIndex10'>&nbsp;</div>
				</div>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonMobilDiger' class='butonMasaSag butonYesil btn butonIcon'>
					<i class="bi bi-chevron-double-left"></i>
					<div class='MobilButonOkSol zIndex10'>&nbsp;</div>
					<div class='MobilButonOkAlt zIndex10'>&nbsp;</div>
				</div>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonKalkMobil' class='butonMasaSag butonYesil btn butonIcon'>
					<i class="bi bi-box-arrow-left"></i>
					</div>
			</div>
			<div id='MasaDivDigerIcerik' class='MasaDivDigerIcerik MobilGizle'>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaOkeyButonAyar' class='butonYesil butonMasaSag btn butonIcon'><i class="bi bi-gear"></i></div>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonSkorlar' class='butonYesil butonMasaSag btn butonIcon'>
					<i class="bi bi-graph-up"></i>

				</div>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonBanListe' class='butonYesil butonMasaSag btn butonIcon'>
					<i class="bi bi-slash-circle"></i>
				</div>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonSikayet' class='butonMasaSag butonYesil btn butonIcon'>
					<i class="bi bi-exclamation-triangle"></i>
					</div>
					<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonKalk' class='butonMasaSag butonYesil btn butonIcon MobilGizle'>
					<i class="bi bi-box-arrow-left"></i>
				</div>
				</div>
				
		</div>
		<div id='MasaOkeyUst' class='MasaOkeyUst MasaOyunOrtakUstT MasaOyunOrtakUstR'>
			<table style='width: 100%; height: 85%;'><tr>
				<td colspan="5" style='text-align: center; height: 1%;'>
					<div class='MasaNickUstDis'>
						<div id='MasaMobilSohbetUst' class='MasaMobilSohbet FontK Gizli GizliPC'>&nbsp;</div>
						<div class='Mtr2519 FontK' style='margin-top: 3px;'>
							<label class='Hand' style='display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:7px;border:1px solid rgba(255,255,255,.38);background:linear-gradient(180deg,#1f4e7c 0%,#163d63 100%);color:#fff;font-weight:bold;box-shadow:0 1px 4px rgba(0,0,0,.28);text-shadow:0 1px 1px rgba(0,0,0,.25);box-sizing:border-box;'><input name='MasaButonOtoPilot' id='MasaButonOtoPilot' class='OrtaFont' type='checkbox' value='0' style='margin:0;width:15px;height:15px;flex:0 0 auto;'> Oto Pilot</label>
						</div>
						<div id='MasaNickUst' class='MasaNickYatay MasaNickOrtak'>
							<div id='MasaResimDiv'><img id='MasaResimImg' src='res/avatardef.png'></div>
							<div class='MasaNickDivDis'>
								<table class='MasaNickDivTable'><tr><td class='MasaNickDivTd'>
									<div id='MasaNickDiv' class='FontK'>&nbsp;</div>
									<div style='clear: both;'></div>
									<div class='MasaBotButonBg butonYesil' style='display: inline-block;'>
										<div id='MasaButonBotArti' class='butonBotYatay butonText FontK'>&nbsp;Bot +&nbsp;</div>
										<div id='MasaButonBotEksi' class='butonBotYatay butonText FontK'>&nbsp;Bot -&nbsp;</div>
									</div>
								</td></tr></table>
							</div>
						</div>
					</div>
				</td></tr><tr>
				<td style='text-align: right; vertical-align: middle;'>
					<div class='MasaNickSolDis'>
						<div id='MasaMobilSohbetSol' class='MasaMobilSohbet FontK Gizli GizliPC'>&nbsp;</div>
						<div id='MasaNickSol' class='MasaNickDikey MasaNickOrtak'>
							<div id='MasaResimDiv'><img id='MasaResimImg' src='res/avatardef.png'></div>
							<div class='MasaNickClear1'></div>
							<div class='MasaNickDivDis'>
								<table class='MasaNickDivTable'><tr><td class='MasaNickDivTd'>
									<div class='MasaNickStrDis'><div id='MasaNickDiv' class='FontK'>&nbsp;</div></div>
									<div class='MasaNickClear2'></div>
									<div class='MasaBotButonStrDis'>
										<div class='MasaBotButonBg butonYesil' style='display: inline-block;'>
											<div id='MasaButonBotArti' class='butonText FontK'>&nbsp;Bot +&nbsp;</div>
											<div id='MasaButonBotEksi' class='butonText FontK'>&nbsp;Bot -&nbsp;</div>
										</div>
									</div>
								</td></tr></table>
							</div>
						</div>
					</div>
				</td>
				<td style='text-align: center;'>
					<table style='width: 100%; height: 100%;'><tr>
						<td style='vertical-align: middle; text-align: center;'>
							<div class='OkeyTasAlaniAl1Dis OkeyTasAlaniCerceve OkeyTasBoyutu'>
								<div id='OkeyTasAlaniAl1' class='OkeyTasBoyutu'>&nbsp;</div>
							</div>
						</td></tr><tr><td style='vertical-align: middle; text-align: center;'>
							<div class='OkeyTasAlaniAlDis OkeyTasAlaniCerceve OkeyTasBoyutu'>
								<div id='OkeyTasAlaniAl' class='OkeyTasBoyutu'>&nbsp;</div>
							</div>
						</td></tr>
					</table>
					
					
				</td>
				<td style='text-align: center; position: relative; vertical-align: middle;'>
					<table style='width: 100%; height: 100%;'><tr>
						<td style='text-align: center; vertical-align: bottom;'>
							<div id='OkeyOrtaTaslar' class='OkeyOrtaTaslar' >
								<div class='OkeyTasAlaniCerceve OkeyTasBoyutu'>
									<div id='OkeyTasAlaniGosterge' class='OkeyTasBoyutu'>&nbsp;</div>
								</div>
								<div class='OkeyTasAlaniCerceve OkeyTasBoyutu' style='margin: 0px 0px 0px 5px;'>
									<div id='OkeyTasAlaniCek' class='OkeyTasBoyutu'>
										<table><tr><td><div id='OkeyTasSay' class='FontK'>&nbsp;</div></td></tr></table>
									</div>
								</div>
								<div id='MasaGeriSayimDiv'>
									<div class='MasaGeriSayimDivIc'>
										<canvas id='Mtr3687'></canvas>
									</div>
								</div>
							</div>
						</td></tr><tr><td style='text-align: center;'>
							<div id='MasaDivZamanliMesajDis'><div id='MasaDivZamanliMesaj' class='FontK'>&nbsp;</div></div>	
						</td></tr>
						<tr><td style="vertical-align: middle;">
						<div class="mobilislevbuton">			
<div id="MasaOkeyButonElimiDiz" class="butonYesil  butonIcon FontK" style="float:left;" tooltip="Elimi Seri Diz">
									<table><tbody><tr>
									<td class="IconMt" style="vertical-align: middle;">
									<div style="width: 100%; height: 100%; background-image: url(res/okey/masa_icon_diz.png?ver=<?php echo $Ver; ?>); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></td></tr></tbody></table>
										</div>
<div id="MasaOkeyButonElimiCiftDiz" class="butonYesil  butonIcon FontK" style="float:left;margin-left:10px;" tooltip="Elimi �ift Diz">
									<table><tbody><tr>
									<td class="IconMt" style="vertical-align: middle;">
									<div style="width: 100%; height: 100%; background-image: url(res/okey/masa_icon_dizcift.png?ver=<?php echo $Ver; ?>); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></td></tr></tbody></table>
										</div>

<div id="MasaOkeyButonCiftGit" class="butonYesil butonIcon FontK" style="float:left;margin-left:10px;" tooltip="�ifte Git">
									<table><tbody><tr>
									<td class="IconMt" style="vertical-align: middle;">
									<div style="width: 100%; height: 100%; background-image: url(res/okey/masa_icon_ciftegit.png?ver=<?php echo $Ver; ?>); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></td></tr></tbody></table>
										</div>
<div id="MasaOkeyButonTurDon" class="butonYesil butonIcon FontK" style="float:left;margin-left:10px;" tooltip="Tur D�n">
									<table><tbody><tr>
									<td class="IconMt" style="vertical-align: middle;">
									<div style="width: 100%; height: 100%; background-image: url(res/okey/masa_icon_turdon.png?ver=<?php echo $Ver; ?>); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></td></tr></tbody></table>
								</div>
</div>
						
						<td></tr>
					</table>
				</td>
				<td style='text-align: center;'>
					<table style='width: 100%; height: 100%;'><tr>
						<td style='vertical-align: middle; text-align: center;'>
							<div class='OkeyTasAlaniAl2Dis OkeyTasAlaniCerceve OkeyTasBoyutu'>
								<div id='OkeyTasAlaniAl2' class='OkeyTasBoyutu'>&nbsp;</div>
							</div>
						</td></tr><tr><td style='vertical-align: middle; text-align: center;'>
							<div class='OkeyTasAlaniAtDis OkeyTasAlaniCerceve OkeyTasBoyutu'>
								<div id='OkeyTasAlaniAt' class='OkeyTasBoyutu'>&nbsp;</div>
							</div>
						</td></tr>
					</table>
				</td>
				<td style='text-align: left; vertical-align: middle;'>
					<div class='MasaNickSagDis'>
						<div id='MasaMobilSohbetSag' class='MasaMobilSohbet FontK Gizli GizliPC'>&nbsp;</div>
						<div id='MasaNickSag' class='MasaNickDikey MasaNickOrtak'>
							<div id='MasaResimDiv'><img id='MasaResimImg' src='res/avatardef.png'></div>
							<div class='MasaNickClear1'></div>
							<div class='MasaNickDivDis'>
								<table class='MasaNickDivTable'><tr><td class='MasaNickDivTd'>
									<div class='MasaNickStrDis'><div id='MasaNickDiv' class='FontK'>&nbsp;</div></div>
									<div class='MasaNickClear2'></div>
									<div class='MasaBotButonStrDis'>
										<div class='MasaBotButonBg butonYesil' style='display: inline-block;'>
											<div id='MasaButonBotArti' class='butonText FontK'>&nbsp;Bot +&nbsp;</div>
											<div id='MasaButonBotEksi' class='butonText FontK'>&nbsp;Bot -&nbsp;</div>
										</div>
									</div>
								</td></tr></table>
							</div>
						</div>
					</div>
				</td>
			</tr></table>
		</div>
		<div style='clear: both;'></div>
		<div id='MasaOkeyOrta' class='MasaOkeyOrta MasaOyunOrtakOrta'>
		<table id="masatable"><tr><td style="width:33%;" class="masaislevdis">
		<table style='width: 100%;'>
		<tr class="OkeyTasBoyutu">
				<td style="width:100%;vertical-align: middle;">
		<div id='MasaOkeyButonElimiDiz' class='butonYesil btn butonIcon FontK' style="float:right;border-bottom-left-radius: 24px;border-top-left-radius: 24px;">
									<table><tr>
									<td class="IconMt" style="vertical-align: middle;">
									<div style="float:left;width: 100%; height: 100%; background-image: url(res/okey/masa_icon_diz.png?ver=<?php echo $Ver; ?>); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></td><td style="vertical-align: middle;" class="masaislevbuton"><div style="float:left"> Seri Diz </div>
									</td></tr></table>
										</div></td></tr>
										<tr class="OkeyTasBoyutu">
				<td style="width:100%;vertical-align: middle;">
		<div id='MasaOkeyButonElimiCiftDiz' class='butonYesil btn butonIcon FontK' style="float:right;border-bottom-left-radius: 24px;border-top-left-radius: 24px;">
									<table><tr>
									<td class="IconMt" style="vertical-align: middle;">
									<div style="float:left;width: 100%; height: 100%; background-image: url(res/okey/masa_icon_dizcift.png?ver=<?php echo $Ver; ?>); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></td><td style="vertical-align: middle;" class="masaislevbuton"><div style="float:left"> �ift Diz </div>
									</td></tr></table>
										</div></td></tr>
									
									
									
									
									</table></td>
											
									<td style="width:33%;">
				<div class='OkeyTasAlaniIc'>
				<div class='MasaNickAltDis' style="position:relative;top:-25px;">
				<div style="clear:both;"></div>
					<div id='MasaMobilSohbetAlt' class='MasaMobilSohbet FontK Gizli GizliPC'>&nbsp;</div>
					<div id='MasaNickAlt' class='MasaNickYatay MasaNickOrtak'>
						<div id='MasaResimDiv'><img id='MasaResimImg' src='res/avatardef.png'></div>
						<div class='MasaNickDivDis'>
							<table class='MasaNickDivTable'><tr><td class='MasaNickDivTd'>
								<div id='MasaNickDiv' class='FontK'>&nbsp;</div>
								
								<div class='MasaBotButonBg butonYesil' style='display: inline-block;'>
									<div id='MasaButonBotArti' class='butonBotYatay butonText FontK'>&nbsp;Bot +&nbsp;</div>
									<div id='MasaButonBotEksi' class='butonBotYatay butonText FontK'>&nbsp;Bot -&nbsp;</div>
								</div>
							</td></tr></table>
						</div>
					</div>
				</div>
				<div style='clear: both;'></div>
				<div id='OkeyIstakaDiv'>
					<table id='OkeyIstakaOrtaDiv'>
						<tr>
							<td id='OkeyIstakaSolDiv'>&nbsp;</td>
							<td style='display: inline-block;'>
								<div id='OkeyIstakaOrtaKisim'>
									<div id='OkeyIstakaYaziStr' class='Gizli OrtaFont' style="z-index:1"><table>
									 <tr><td><div id='YaziStr'></div></td></tr>
									<tr><td><div id='YaziStr2'></div></td></tr>
									</table></div>
									<div id='OkeyIstakaUstSira'>&nbsp;</div>
									<div style='clear: both;'></div>
									<div id='OkeyIstakaAltSira'>&nbsp;</div>
								</div>
								<div style='clear: both;'></div>
								<div id='OkeyIstakaAltDiv'>&nbsp;</div>
							</td>
							<td id='OkeyIstakaSagDiv'>&nbsp;</td>
													</tr>
					</table>
				</div>
			</div>
			</td>
			<td style="width:33%;" class="masaislevdis">
		<table style='width: 100%;'>
		<tr class="OkeyTasBoyutu">
				<td style="width:100%;vertical-align: middle;">
		<div id='MasaOkeyButonCiftGit' class='butonYesil btn butonIcon FontK' style="float:left;border-bottom-right-radius: 24px;border-top-right-radius: 24px;">
									<table><tr>
									<td class="IconMt" style="vertical-align: middle;">
									<div style="float:left;width: 80%; height: 80%; background-image: url(res/okey/masa_icon_ciftegit.png?ver=<?php echo $Ver; ?>); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></td><td style="vertical-align: middle;" class="masaislevbuton"><div style="float:left"> �ifte Git </div>
									</td></tr></table>
										</div></td></tr>
										<tr class="OkeyTasBoyutu">
				<td style="width:100%;vertical-align: middle;">
		<div id='MasaOkeyButonTurDon' class='butonYesil btn butonIcon FontK' style="float:left;border-bottom-right-radius: 24px;border-top-right-radius: 24px;">
									<table><tr>
									<td class="IconMt" style="vertical-align: middle;">
									<div style="float:left;width: 100%; height: 100%; background-image: url(res/okey/masa_icon_turdon.png?ver=<?php echo $Ver; ?>); background-size: 80% 80%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></td><td style="vertical-align: middle;" class="masaislevbuton"><div style="float:left"> Tur D�n </div>
									</td></tr></table>
										</div></td></tr>
									
									
									
									
									</table></td>
			</tr>
			<tr><td class="masaislevdis"></td><td>

			</td><td class="masaislevdis"></td></tr>
			</table>
		</div>
		<div style='clear: both;'></div>
		<div id='MasaOkeyAlt' class='MasaOkeyAlt MasaOyunOrtakAlt'>
			<div id='MasaMesajContainer' class='OrtaFont MasaMesajContainer MobilGizle'>
				<div id='MasaYaziAlani' class='MasaArkaPanelYaziGorun'>
					<label class='SabitSagUst Hand'><input name='MasaScrollKaydir' id='MasaScrollKaydir' type='checkbox' class='OrtaFont' value='1'>Kayd�r</label>
					<div id='MasaYaziTahtasi' class='Mtr172'></div>
					<div id='YaziKutusuMasa' class='YaziKutusuGenel'>
						<div id='GulNesneDiv' class='Gizli SabitSagAlt SmileyClass'>&nbsp;</div>
						<div id='IsmarlaNesneDiv' class='Gizli SabitSagAlt SmileyClass'>&nbsp;</div>
						<div class='FormAyarLbl FGenX OrtaFont'>
							<div id='SalonNicklerSolButonDiv' class='butonMavi IconYazi butonIcon Gizli'>&nbsp;</div>
							<div id='TemizleButonDiv' class='butonMavi IconYaziB butonIcon'>&nbsp;</div>
								<div id='IsmarlaButonDiv' class='butonMavi IconYaziB butonIcon'>&nbsp;</div>
							<div id='ResuploadDiv' class='butonMavi IconYaziB butonIcon'>&nbsp;</div>
							<div id='GulButonDiv' class='butonMavi IconYaziB butonIcon'>&nbsp;</div>
							<div id='GonderButonDiv' class='butonKirmizi IconYaziB butonIcon'>&nbsp;</div>
							<div class='FGenXIc IconYaziTp'>
								<div id='GonderButonMobilDiv' class='butonMobilGonder butonKirmizi OrtaFont butonText'><table><tr><td>G�nder</td></tr></table></div>
<form>							
							<input type='text' id='MasaOkeyYaziInp' name='MasaOkeyYaziInp' class='Mtr23974 Mtr562 FGenY Mtr54 OrtaFont' autocomplete='off'>
							</form>
							</div>
						</div>
					</div>
				</div>
			</div>
			<div id='MasaNickContainer' class='MasaNickContainer MobilGizle'>
				<div id='MasaNickler'></div>
			</div>
		</div>
	</div>
</div>

<div class="modal fade OrtaFont" id="masafiltremodal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Masa Filtrele</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
     <form>
				<div class='FormAyarLbl FGenX'><label>Oynanma : </label><div class='FGenXIc'>
					<select name='DlgOkeyFltInpOynanmayan' id='DlgOkeyFltInpOynanmayan' class='OrtaFont Hand Mtr54'>
						<option value='0'>Filtre Yok</option>
						<option value='1'>Oynanan Masalar</option>
						<option value='2'>Oynanmayan Masalar</option>
					</select>
				</div></div>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>D�ello : </label><div class='FGenXIc'>
					<select name='DlgOkeyFltInpDuello' id='DlgOkeyFltInpDuello' class='OrtaFont Hand Mtr54'>
						<option value='0'>Filtre Yok</option>
						<option value='1'>A��k</option>
						<option value='2'>Kapal�</option>
						
					</select>
				</div></div>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Oynanma H�z� : </label><div class='FGenXIc'>
					<select name='DlgOkeyFltInpSpeed' id='DlgOkeyFltInpSpeed' class='OrtaFont Hand Mtr54'>
						<option value='0'>Filtre Yok</option>
						<option value='1'>Normal</option>
						<option value='2'>H�zl�</option>
						<option value='3'>Yava�</option>
						
					</select>
				</div></div>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>G�sterge : </label><div class='FGenXIc'>
					<select name='DlgFltInpGostergeli' id='DlgFltInpGostergeli' class='OrtaFont Hand Mtr54'>
						<option value='0'>Filtre Yok</option>
						<option value='1'>G�stergeli Masalar</option>
						<option value='2'>G�stergesiz Masalar</option>
					</select>
				</div></div>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Renk : </label><div class='FGenXIc'>
					<select name='DlgFltInpRenkli' id='DlgFltInpRenkli' class='OrtaFont Hand Mtr54'>
						<option value='0'>Filtre Yok</option>
						<option value='1'>Renkli Masalar</option>
						<option value='2'>Renksiz Masalar</option>
					</select>
				</div></div>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>E� : </label><div class='FGenXIc'>
					<select name='DlgFltInpEsli' id='DlgFltInpEsli' class='OrtaFont Hand Mtr54'>
						<option value='0'>Filtre Yok</option>
						<option value='1'>E�li Masalar</option>
						<option value='2'>E�siz Masalar</option>
					</select>
				</div></div>
			</form>
      </div>
      <div class="modal-footer">
	  <button  type="button" id='SalonMasaFiltreTmzlButonDiv1' class="btn btn-success">F. Temizle</button>
	   <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonKapat">Vazge�</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Tamam</button>
      </div>
    </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="yenimasamodal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content" style="max-width:400px">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Yeni Masa A�</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
	  
<div class="masa-tabs">
    <button type="button" class="masa-tab active" data-tab="okeymasaac">
        Okey
    </button>
    <button type="button" class="masa-tab" data-tab="batakmasaac">
        Batak
    </button>
    <button type="button" class="masa-tab" data-tab="yuzbirmasaac" style="display:none">101 Okey</button>
    <button type="button" class="masa-tab" data-tab="pistimasaac" style="display:none">Pi&#351;ti</button>
</div>
<div id="pistimasaac" class="tab-content">
<form class="pst-create" onsubmit="return false">
<label class="FormAyarLbl FGenY Hand"><input type="checkbox" id="pstPrivate"> &Ouml;zel Masa</label><div style="clear:both"></div><hr>
<label class="FormAyarLbl FGenY Hand"><input type="checkbox" id="pstSolo"> Rakipsiz Masa (Bilgisayara Kar&#351;&#305;)</label><div style="clear:both"></div><hr>
<div class="FormAyarLbl FGenX"><label>Ka&ccedil; El :</label><div class="FGenXIc"><select id="pstEls" class="OrtaFont Hand Mtr54"><option>1</option><option selected>3</option><option>5</option><option>7</option><option>11</option></select></div></div><div style="clear:both"></div><hr>
<div class="FormAyarLbl FGenX"><label>Masa H&#305;z&#305; :</label><div class="FGenXIc"><select id="pstSeconds" class="OrtaFont Hand Mtr54"><option value="30">Normal</option><option value="20">H&#305;zl&#305;</option><option value="45">Yava&#351;</option></select></div></div><div style="clear:both"></div><hr>
<div class="FormAyarLbl FGenX"><label>D&uuml;ello Puan&#305; :</label><div class="FGenXIc"><select id="pstDuel" class="OrtaFont Hand Mtr54"><option value="0">D&uuml;ello Yok</option></select></div></div><div style="clear:both"></div><hr>
<label class="FormAyarLbl FGenY Hand"><input type="checkbox" id="pstChat" checked> Sohbet A&ccedil;&#305;k</label><div style="clear:both"></div>
<label class="FormAyarLbl FGenY Hand"><input type="checkbox" id="pstWatch" checked> &#304;zleyiciye A&ccedil;&#305;k</label><div style="clear:both"></div>
<label class="FormAyarLbl FGenY Hand"><input type="checkbox" id="pstShowCards"> Kart G&ouml;sterimi A&ccedil;&#305;k</label><div style="clear:both"></div>
<hr>
<div class="FormAyarLbl FGenX"><label class="FormAyarLbl Hand"><input type="checkbox" id="pstLock" class="OrtaFont"> &#350;ifreli Masa : </label><div class="FGenXIc"><input type="password" id="pstPassword" class="OrtaFont FGenY Mtr54" maxlength="128" autocomplete="new-password" disabled></div></div>
<div style="clear:both"></div>
</form></div>
<div id="yuzbirmasaac" class="tab-content m101-create">
<label><input type="checkbox" id="m101es"> E&#351;li oyun</label>
<label><input type="checkbox" id="m101kat"> Katlamal&#305;</label>
<label>El say&#305;s&#305;<select id="m101els"><option>1</option><option>3</option><option selected>5</option><option>7</option><option>11</option></select></label>
<label>Hamle s&uuml;resi<select id="m101seconds"><option value="20">H&#305;zl&#305; (20 sn)</option><option value="30" selected>Normal (30 sn)</option><option value="45">Yava&#351; (45 sn)</option></select></label>
</div>
<div id="okeymasaac" class="tab-content active">
      <form>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgOkeyInpOzelMasa' id='DlgOkeyInpOzelMasa' type='checkbox' class='OrtaFont' value='0'> �zel Masa</label>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgOkeyInpRakipsizMasa' id='DlgOkeyInpRakipsizMasa' type='checkbox' class='OrtaFont' value='0'> Rakipsiz Masa (Bilgisayara Kar��)</label>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Say�dan D�� : </label><div class='FGenXIc'>
					<select name='DlgOkeySlctKacEl' id='DlgOkeySlctKacEl' class='OrtaFont Hand Mtr54'></select></div>
				</div>
				<div style='clear: both;'></div>
					<hr>
					<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Masa H�z� : </label><div class='FGenXIc'>
					<select name='DlgOkeySlctHiz' id='DlgOkeySlctHiz' class='OrtaFont Hand Mtr54'>
					<option value="0">Normal</option>
						<option value="2">H�zl�</option>
						<option value="1">Yava�</option>
						
					</select></div>
				</div>
				<div style='clear: both;'></div>
					<hr>
				<div style='clear: both;'></div>	
					<div class='FormAyarLbl FGenX'><label>D�elo : </label><div class='FGenXIc'>
					<select name="DlgOkeySlctDuello" id="DlgOkeySlctDuello" class="OrtaFont Hand Mtr54">
						<option value="0">Kapal�</option>
						<option value="100000">100.000 Puan</option>
						<option value="500000">500.000 Puan</option>
						<option value="1000000">1.000.000 Puan</option>
						<option value="10000000">10.000.000 Puan</option>
						<option value="50000000">50.000.000 Puan</option>
						</select>
				</div>
				</div>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Bot Say�s� : </label><div class='FGenXIc'>
					<select name='DlgOkeySlctBotSayi' id='DlgOkeySlctBotSayi' class='OrtaFont Hand Mtr54'>
						<option value='0'>0</option>
						<option value='1'>1</option>
						<option value='2'>2</option>
					</select>
				</div></div>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY50 Hand'><input name='DlgOkeyInpGostergeli' id='DlgOkeyInpGostergeli' type='checkbox' class='OrtaFont' value='1' checked> Gostergeli</label>
				<label class='FormAyarLbl FGenY50Mr Hand'><input name='DlgOkeyInpRenkli' id='DlgOkeyInpRenkli' type='checkbox' class='OrtaFont' value='2' > Renkli</label>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgOkeyInpEsli' id='DlgOkeyInpEsli' type='checkbox' class='OrtaFont' value='3'> E�li</label>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY50 Hand'><input name='DlgOkeyInpSohbetAcik' id='DlgOkeyInpSohbetAcik' class='OrtaFont' type='checkbox' value='3' checked> Sohbet A��k</label>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY50Mr Hand'><input name='DlgOkeyInpIzlAcik' id='DlgOkeyInpIzlAcik' class='OrtaFont' type='checkbox' value='3' checked> �zleyiciye A��k</label>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label class='FormAyarLbl Hand'><input name='DlgOkeyInpSifreliMasa' id='DlgOkeyInpSifreliMasa' type='checkbox' class='OrtaFont' value='0'> �ifreli Masa : </label><div class='FGenXIc'>
					<input name='DlgOkeyInpSifre' id='DlgOkeyInpSifre' type='text' tabindex='3' class='OrtaFont FGenY Mtr54' value='' autocomplete='off' disabled>
				</div></div>
			</form>
			</div>
		<div id="batakmasaac" class="tab-content">
<form>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgBatakInpOzelMasa' id='DlgBatakInpOzelMasa' type='checkbox' class='OrtaFont' value='0'> �zel Masa</label>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgOkeyInpRakipsizMasa' id='DlgOkeyInpRakipsizMasa' type='checkbox' class='OrtaFont' value='0'> Rakipsiz Masa (Bilgisayara Kar��)</label>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Ka� El : </label><div class='FGenXIc'>
					<select name='DlgBatakSlctKacEl' id='DlgBatakSlctKacEl' class='OrtaFont Hand Mtr54'></select></div>
				</div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Masa H�z� : </label><div class='FGenXIc'>
					<select name='DlgBatakSlctHiz' id='DlgBatakSlctHiz' class='OrtaFont Hand Mtr54'>
					<option value="0">Normal</option>
						<option value="2">H�zl�</option>
						<option value="1">Yava�</option>
							</select></div>
				</div>
				<div style='clear: both;'></div>
					<hr>
				<div style='clear: both;'></div>
				
					<div class='FormAyarLbl FGenX'><label>D�elo : </label><div class='FGenXIc'>
					<select name="DlgBatakSlctDuello" id="DlgBatakSlctDuello" class="OrtaFont Hand Mtr54">
						<option value="0">Kapal�</option>
							</select>
				</div>
				</div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Bot Say�s� : </label><div class='FGenXIc'>
					<select name='DlgBatakSlctBotSayi' id='DlgBatakSlctBotSayi' class='OrtaFont Hand Mtr54'>
						<option value='0'>0</option>
						<option value='1'>1</option>
						<option value='2'>2</option>
					</select>
				</div></div>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Oyun T�r� : </label><div class='FGenXIc'>
					<select name='DlgBatakSlctBatakTipi' id='DlgBatakSlctBatakTipi' class='OrtaFont Hand Mtr54'>
						<option value='0'>�haleli</option>
						<option value='1'>�hale (Art�rmal�)</option>
						<option value='2'>�halesiz (Koz Ma�a)</option>
					</select>
				</div></div>
				<div style='clear: both;'></div>
								<div class='FormAyarLbl FGenX Gizli' id="Yanac"><label>Yan : </label><div class='FGenXIc'>
					<select name='DlgBatakSlctBatakYan' id='DlgBatakSlctBatakYan' class=' OrtaFont Hand Mtr54'>
						<option value='0'>Yans�z</option>
						<option value='1'>Yan 1</option>
						<option value='2'>Yan 2</option>
					</select>
				<div style='clear: both;'></div>
								
				</div></div>
				<hr>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgBatakInpSohbetAcik' id='DlgBatakInpSohbetAcik' class='OrtaFont' type='checkbox' value='3' checked> Sohbet A��k</label>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgBatakInpIzlAcik' id='DlgBatakInpIzlAcik' class='OrtaFont' type='checkbox' value='3' checked> �zleyiciye A��k</label>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label class='FormAyarLbl Hand'><input name='DlgBatakInpSifreliMasa' id='DlgBatakInpSifreliMasa' type='checkbox' class='OrtaFont' value='0'> �ifreli Masa : </label><div class='FGenXIc'>
					<input name='DlgBatakInpSifre' id='DlgBatakInpSifre' type='text' tabindex='3' class='OrtaFont FGenY Mtr54' value='' autocomplete='off' disabled>
				</div></div>
			</form>
</div>		
			
			
      </div>
      <div class="modal-footer">
	   <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Vazge�</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Tamam</button>
      </div>
    </div>
  </div>
</div>


<div class="modal fade OrtaFont" id="modalOkeyMasaAyar" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Masay� Ayarlar�</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<form>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgOkeyInpAyarOzelMasa' id='DlgOkeyInpAyarOzelMasa' class='OrtaFont' type='checkbox' value='0'> �zel Masa</label>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Say�dan D�� : </label><div class='FGenXIc'>
					<select name='DlgOkeySlctAyarKacEl' id='DlgOkeySlctAyarKacEl' class='OrtaFont Hand Mtr54' disabled></select></div>
				</div>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>	
					<div class='FormAyarLbl FGenX'><label>D�elo : </label><div class='FGenXIc'>
					<select name="DlgOkeySlctDuello" id="DlgOkeySlctDuello" class="OrtaFont Hand Mtr54" disabled>
						<option value="0">Kapal�</option>
						<option value="100000">100.000 Puan</option>
						<option value="500000">500.000 Puan</option>
						<option value="1000000">1.000.000 Puan</option>
						<option value="10000000">10.000.000 Puan</option>
						<option value="50000000">50.000.000 Puan</option>
						</select>
				</div>
				<div style='clear: both;'></div>
				<hr>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgOkeyInpAyarGost' id='DlgOkeyInpAyarGost' class='OrtaFont' type='checkbox' value='1' checked> Gostergeli</label>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgOkeyInpAyarRenkli' id='DlgOkeyInpAyarRenkli' class='OrtaFont' type='checkbox' value='2' checked> Renkli</label>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgOkeyInpAyarEsli' id='DlgOkeyInpAyarEsli' class='OrtaFont' type='checkbox' value='3'> E�li</label>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgOkeyInpAyarSohbetAcik' id='DlgOkeyInpAyarSohbetAcik' class='OrtaFont' type='checkbox' value='3' checked> Sohbet A��k</label>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgOkeyInpAyarIzlAcik' id='DlgOkeyInpAyarIzlAcik' class='OrtaFont' type='checkbox' value='3' checked> �zleyiciye A��k</label>
				<div style='clear: both;'></div>
				<div id='DlgButonSifreBelirle' class='FormAyarLbl FGenY butonYesil butonText'>Masay� �ifrele</div>
				<div style='clear: both;'></div>
				<div id='DlgButonSifreDegistir' class='Gizli FGenY50 butonYesil butonText'>�ifre De�i�tir</div>
				<div id='DlgButonSifreKaldir' class='Gizli FGenY50Mr butonYesil butonText'>�ifreyi Kald�r</div>
			</form>
		</div>
      </div>
      <div class="modal-footer">
	  <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Kapat</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Kaydet</button>
      </div>
    </div>
  </div>
</div>
</div>
<div class="modal fade OrtaFont" id="modalOkeySkor" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content" style="width:fit-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Skorlar</h6>
		<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
        </div>
      <div class="modal-body">
      <div id="description"></div>
      </div>
       </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="modalOkeyAcilanEl" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content" style="width:fit-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">A��lan El</h6>
        </div>
      <div class="modal-body">
      <div id="description">
			<div id='Mtr78'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='OkeyIstakaDiv'>
				<table id='OkeyIstakaOrtaDiv'>
					<tr>
						<td id='OkeyIstakaSolDiv'>&nbsp;</td>
						<td style='display: inline-block;'>
							<div id='OkeyIstakaOrtaKisim'>
								<div id='OkeyIstakaUstSira'>&nbsp;</div>
								<div style='clear: both;'></div>
								<div id='OkeyIstakaAltSira'>&nbsp;</div>
								<div style='clear: both;'></div>
								<div id='OkeyIstakaAltDiv'>&nbsp;</div>
							</div>
						</td>
						<td id='OkeyIstakaSagDiv'>&nbsp;</td>
					</tr>
				</table>
			</div>
		</div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Tamam</button>
      </div>
    </div>
  </div>
</div>

<!-- BATAK MASA VE OYUN SABLONLARI: frame.batak.php -->
<!-- !!! BATAK !!! -->
<div id='IskeletSalonMasaBatakListe' class='Gizli Mtr62Tekil OrtaFont'>
<div class="Mtr6m Gizli" id="Mtr6m"><div class="Mtr62mc FontK" id="Mtr62mc"></div></div>
<div style="height:100%" id="Mtr62mcs">
	<div id='Mtr62NoDiv' style='display: none;'>&nbsp;</div>
	<div class='Mtr621 FontK'>
		<div id='Mtr62BilgiMasaNoStr' class='FontML'>#</div>
		<div id='Mtr62BilgiOzelIcon' class='IconMLI'></div>
		<table id='SalonMasaUstDiv'><tr><td>
			<div id='SalonMasaUstNick' class='Gizli Mtr62Nick FontK'>
				<img id='SalonMasaUstNickImg' class='IconML'>
				<div id='SalonMasaUstNickID'>&nbsp;</div>
			</div>
			<div id='SalonMasaUstButon' class='SalonOynaOrtak butonSari butonText FontK'>Oyna</div>
		</td></tr></table>
		<table class='Mtr62OrtaDiv'><tr>
			<td id='SalonMasaSolDiv'>
				<div id='SalonMasaSolNick' class='Gizli Mtr62Nick FontK'>
					<img id='SalonMasaSolNickImg' class='IconML'>
					<div id='SalonMasaSolNickID'>&nbsp;</div>
				</div>
				<div id='SalonMasaSolButon' class='SalonOynaOrtak butonSari butonText FontK'>Oyna</div>
			</td><td class='Mtr62IzleDiv'>
				<div id='Mtr62IzleButon' class='butonMavi IconO butonIcon'>
					<div style='width: 100%; height: 100%;'>&nbsp;</div>
				</div>
			</td><td id='SalonMasaSagDiv'>
				<div id='SalonMasaSagNick' class='Gizli Mtr62Nick FontK'>
					<img id='SalonMasaSagNickImg' class='IconML'>
					<div id='SalonMasaSagNickID'>&nbsp;</div>
				</div>
				<div id='SalonMasaSagButon' class='SalonOynaOrtak butonSari butonText FontK'>Oyna</div>
		</td></tr></table>
		<table id='SalonMasaAltDiv'><tr><td>
			<div class='SalonMasaAlt'>
				<div id='SalonMasaAltNick' class='Gizli Mtr62Nick FontK'>
					<img id='SalonMasaAltNickImg' class='IconML'>
					<div id='SalonMasaAltNickID'>&nbsp;</div>
				</div>
				<div id='SalonMasaAltButon' class='SalonOynaOrtak butonSari butonText FontK'>Oyna</div>
			</div>
		</td></tr></table>
	</div>
	<div class='Mtr622'>
		<div class='masa-rozet-grup' aria-label='Masa oyun turu ve modlari'></div>
		<span class='tek-lobi-oyun-etiketi tek-lobi-batak'>Batak</span>
		<div id='Mtr62BilgiIconDiv' class='FontML'>
		<div id='Mtr62BilgiIconDuello' class='Gizli Mtr62BilgiIconDuello IconML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiIconOzel' class='Gizli Mtr62BilgiIconOzel IconML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiIconSifre' class='Gizli Mtr62BilgiIconSifre IconML'>&nbsp;</div>
			<div id='Mtr62BilgiIconSpeed' class='Gizli Mtr62BilgiIconSpeed IconML'>&nbsp;</div>
		</div>
		<div class='Mtr62BilgiDiv'>
		<div id='Mtr62BilgiD' class='Mtr62Bilgi FontML'></div>
		<div style='clear: both;'></div>
			<div id='Mtr62BilgiPuan' class='Mtr62Bilgi FontML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id="Mtr62BilgiDuello" class="Mtr62Bilgi FontML">&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='SalonMasaBatakListeSpeed' class='Mtr62Bilgi FontML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='SalonMasaBatakListeBatakTipi' class='Mtr62Bilgi FontML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiSohbet' class='Mtr62Bilgi FontML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiIzlyc' class='Mtr62Bilgi FontML'>&nbsp;</div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiIzlycSayi' class='Mtr62Bilgi FontML'>�zleyiciler : ...</div>
			<div style='clear: both;'></div>
			<div id='Mtr62BilgiDurum' class='Mtr62Bilgi FontML'>Durum : ...</div>
		</div>
	</div>
	</div>
</div>



<div id='IskeletMasaBatak' class='Gizli OrtaFont' style='float: left; height: 100%; width: 100%;'>
	<div id='MasaIcerikDiv' >
		<div id='MasaPanelSol' class='Mtr251 FontK'>
			<div id='Mtr251Info' class='Mtr251Info FontK zIndex10 MobilGizle'>
				<div id='MasaAyarlarDiv'></div>
				<div style='clear: both;'></div>
				<div id='MasaAyarlarDiv2'></div>
			</div>
			<div id='MasaButonMobilInfo' class='GizliPC zIndex10 butonYesil btn butonIcon' style='margin-bottom: 3px;'>
				<i class="bi bi-info-lg"></i>
				<div class='MobilButonOkSag zIndex10'>&nbsp;</div>
				<div class='MobilButonOkAlt zIndex10'>&nbsp;</div>
			</div>
			<div style='clear: both;' class='GizliPC GizliMobilD'></div>
			
		</div>
			<div id='MasaPanelSag' class='MasaStickerPanelBtn FontK' style="position: absolute;right: 0px;z-index:5">
			<div id='MasaMobilIzlSohbet' class='MasaMobilSohbetIzl MasaMobilSohbet FontK Gizli GizliPC'>&nbsp;</div>
			<div id='MasaButonBaslat' class='butonKirmizi butonMasaSag btn butonIcon MasaButonOynanmiyor'><i class="bi bi-play"></i></div>	
			<div style='clear: both;' class='GizliMobilD'></div>
		<div id="MasaOkeyButonDavet" class="butonYesil butonMasaSag btn butonIcon DavetEt"><i class="bi bi-person-add"></i></div>
			<div style='clear: both;' class='GizliMobilD'></div>
			<div id='MasaButonExtPanel' class='GizliPC GizliMobilD2 butonKirmizi butonMasaSag btn butonIcon'>
				<i class="bi bi-boombox"></i>
				<div class='MobilButonOkSol zIndex10'>&nbsp;</div>
			</div>
			<div style='clear: both;' class='GizliPC GizliMobilD'></div>
			<div class='MobilButonGoster'>
				<div id='MasaButonMobilMesajlar' class='butonMasaSag butonYesil btn butonIcon'>
					<i class="bi bi-chat-fill"></i>
					<div class='MobilButonOkSol zIndex10'>&nbsp;</div>
					<div class='MobilButonOkAlt zIndex10'>&nbsp;</div>
				</div>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonMobilNickler' class='butonMasaSag butonYesil btn butonIcon'>
					<i class="bi bi-people-fill"></i>
					<div class='MobilButonOkSol zIndex10'>&nbsp;</div>
					<div class='MobilButonOkAlt zIndex10'>&nbsp;</div>
				</div>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonMobilDiger' class='butonMasaSag butonYesil btn butonIcon'>
					<i class="bi bi-chevron-double-left"></i>
					<div class='MobilButonOkSol zIndex10'>&nbsp;</div>
					<div class='MobilButonOkAlt zIndex10'>&nbsp;</div>
				</div>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonKalkMobil' class='butonMasaSag butonYesil btn butonIcon'>
					<i class="bi bi-box-arrow-left"></i>
					</div>
			</div>
			<div id='MasaDivDigerIcerik' class='MasaDivDigerIcerik MobilGizle'>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaOkeyButonAyar' class='butonYesil butonMasaSag btn butonIcon'><i class="bi bi-gear"></i></div>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonSkorlar' class='butonYesil butonMasaSag btn butonIcon'>
					<i class="bi bi-graph-up"></i>

				</div>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonBanListe' class='butonYesil butonMasaSag btn butonIcon'>
					<i class="bi bi-slash-circle"></i>
				</div>
				<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonSikayet' class='butonMasaSag butonYesil btn butonIcon'>
					<i class="bi bi-exclamation-triangle"></i>
					</div>
									
					<div style='clear: both;' class='GizliMobilD'></div>
				<div id='MasaButonKalk' class='butonMasaSag butonYesil btn butonIcon MobilGizle'>
					<i class="bi bi-box-arrow-left"></i>
				</div>
							
				</div>
				
		</div>
		
		<div id='MasaBatakUst' class='MasaBatakUst MasaOyunOrtakUstT MasaOyunOrtakUstR'>
			<div id='MasaDivZamanliMesajDis' class='MasaOyunOrtakUstTM'><div id='MasaDivZamanliMesaj' class='FontK'>&nbsp;</div></div>
			<div id='BatakDlgElKacAlir' class='BatakExtDlgOrtak Gizli' style="background-color: #212529;">
				<div class='BatakDlgElKacAlirIc SDlgYesil'>
					<div id='BatakSecimButonlar'>
						<div id="DlgBatakBtnElAlmaz" class="butonBatakSecim butonSari butonText OrtaFontto">El Almaz (0)</div>
						<div id="DlgBatakBtn1" class="butonBatakNm1 butonBatakSecim butonMavi butonText OrtaFontto">1</div>
						<div style='clear: both;'></div>
						<div id="DlgBatakBtn2" class="butonBatakSecim butonMavi butonText OrtaFontto">2</div>
						<div id="DlgBatakBtn3" class="butonBatakSecim butonMavi butonText OrtaFontto">3</div>
						<div id="DlgBatakBtn4" class="butonBatakSecim butonMavi butonText OrtaFontto">4</div>
						<div id="DlgBatakBtn5" class="butonBatakNm1 butonBatakSecim butonMavi butonText OrtaFontto">5</div>
						<div style='clear: both;'></div>
						<div id="DlgBatakBtn6" class="butonBatakSecim butonMavi butonText OrtaFontto">6</div>
						<div id="DlgBatakBtn7" class="butonBatakSecim butonMavi butonText OrtaFontto">7</div>
						<div id="DlgBatakBtn8" class="butonBatakSecim butonMavi butonText OrtaFontto">8</div>
						<div id="DlgBatakBtn9" class="butonBatakNm1 butonBatakSecim butonMavi butonText OrtaFontto">9</div>
						<div style='clear: both;'></div>
						<div id="DlgBatakBtn10" class="butonBatakNm2 butonBatakSecim butonMavi butonText OrtaFontto">10</div>
						<div id="DlgBatakBtn11" class="butonBatakNm2 butonBatakSecim butonMavi butonText OrtaFontto">11</div>
						<div id="DlgBatakBtn12" class="butonBatakNm2 butonBatakSecim butonMavi butonText OrtaFontto">12</div>
						<div id="DlgBatakBtn13" class="butonBatakNm1 butonBatakNm2 butonBatakSecim butonMavi butonText OrtaFontto">13</div>
					</div>
					<div id='BatakDlgElKacAlirSkor' class='butonYesil IconB butonIcon Gizli'>
						<div style='width: 100%; height: 100%;background-image: url(res/oyun/masa_icon_skorlar.png); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;'>&nbsp;</div>
					</div>
				</div>
			</div>
			<div id='BatakDlgIhaleyeGir' class='BatakExtDlgOrtak Gizli' style="background-color: #212529;">
				<div class='BatakDlgIhaleyeGirIc SDlgYesil'>
					<div id='BatakSecimButonlar'>
						<div id="DlgBatakBtnPas" class="butonBatakNm1 butonBatakSecim butonSari butonText OrtaFontto">PAS</div>
						<div style='clear: both;'></div>
						<div id="DlgBatakBtn5" class="butonBatakSecim butonMavi butonText OrtaFontto">5</div>
						<div id="DlgBatakBtn6" class="butonBatakSecim butonMavi butonText OrtaFontto">6</div>
						<div id="DlgBatakBtn7" class="butonBatakNm1 butonBatakSecim butonMavi butonText OrtaFontto">7</div>
						<div style='clear: both;'></div>
						<div id="DlgBatakBtn8" class="butonBatakSecim butonMavi butonText OrtaFontto">8</div>
						<div id="DlgBatakBtn9" class="butonBatakSecim butonMavi butonText OrtaFontto">9</div>
						<div id="DlgBatakBtn10" class="butonBatakNm1 butonBatakSecim butonMavi butonText OrtaFontto">10</div>
						<div style='clear: both;'></div>
						<div id="DlgBatakBtn11" class="butonBatakNm2 butonBatakSecim butonMavi butonText OrtaFontto">11</div>
						<div id="DlgBatakBtn12" class="butonBatakNm2 butonBatakSecim butonMavi butonText OrtaFontto">12</div>
						<div id="DlgBatakBtn13" class="butonBatakNm1 butonBatakNm2 butonBatakSecim butonMavi butonText OrtaFontto">13</div>
					</div>
					<div id='BatakDlgIhaleyeGirSkor' class='butonYesil IconB butonIcon Gizli'>
						<div style='width: 100%; height: 100%;background-image: url(res/oyun/masa_icon_skorlar.png); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;'>&nbsp;</div>
					</div>
				</div>
			</div>
			
<div id='BatakDlgIhaleKozSec' class='BatakExtDlgOrtak Gizli' style="background-color: #212529;">
				<div class='BatakDlgIhaleKozSecIc SDlgYesil' style="background-color:white;">
					<div id='BatakSecimButonlar'>
<div id='DlgBatakBtnKozMaca' class='butonBatakSecim butonBeyaz IconB2 butonIcon'>
							<div style='width: 100%; height: 100%;border:2px solid black;'><img src="resx/kart52/IcoMaca.png" style='width: 90%; height: 90%;'>&nbsp;</div>
						</div>					
						<div id='DlgBatakBtnKozKupa' class='butonBatakSecim butonBeyaz IconB2 butonIcon'>
							<div style='width: 100%; height: 100%;border:2px solid black;'><img src="resx/kart52/IcoKupa.png" style='width: 90%; height: 90%;'>&nbsp;</div>
						</div>
						<div id='DlgBatakBtnKozSinek' class='butonBatakSecim butonBeyaz IconB2 butonIcon'>
							<div style='width: 100%; height: 100%;border:2px solid black;'><img src="resx/kart52/IcoSinek.png" style='width: 90%; height: 90%;'> &nbsp;</div>
						</div>	
					<div id='DlgBatakBtnKozKaro' class='butonBatakNm1 butonBatakSecim butonBeyaz IconB2 butonIcon'>
						<div style='width: 100%; height: 100%;border:2px solid black;'><img src="resx/kart52/IcoKaro.png" style='width: 90%; height: 90%;'>&nbsp;</div>
						</div>
								
						
						</div>
					</div>
				</div>
					
			
		<div class='Mtr2519 FontK'>
							<label class='Hand' style='display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:7px;border:1px solid rgba(255,255,255,.38);background:linear-gradient(180deg,#1f4e7c 0%,#163d63 100%);color:#fff;font-weight:bold;box-shadow:0 1px 4px rgba(0,0,0,.28);text-shadow:0 1px 1px rgba(0,0,0,.25);box-sizing:border-box;'><input name='MasaButonOtoPilot' id='MasaButonOtoPilot' class='OrtaFont' type='checkbox' tabindex='-1' value='0' style='margin:0;width:15px;height:15px;flex:0 0 auto;'> Oto Pilot</label>
						</div>
			<div id='MasaButonIslevDiv' class='MasaPanelOrtaButon Gizli'>&nbsp;</div>
			<table style='width: 100%; height: 100%; table-layout: fixed;'><tr>
				<td colspan="3" style='text-align: center; height: 1%;'>
					<div id='BatakCerceveUstDiv'>
						<div id='MasaGeriSayimDiv'>
							<div class='MasaGeriSayimDivIc'>
								<canvas id='Mtr3687'></canvas>
							</div>
							<div id='SecilenKozDivDis' class="Gizli"><div id='SecilenKozDiv' class='IconB'>&nbsp;</div></div>
						</div>
						<div class='MasaNickUstDis'>
							<table class='BatakKartSayUstDis'><tr><td><div id='BatakUstKartSay' class='OrtaFont'>0</div></td></tr></table>
							<div id='MasaMobilSohbetUst' class='MasaMobilSohbet FontK Gizli GizliPC'>&nbsp;</div>
							<div id='MasaNickUst' class='MasaNickYatay MasaNickOrtak MasaNickArka'>
								<div id='MasaIsmarlaIconUstDiv' class='IconK Gizli'></div>
								<div id='MasaResimDiv'><img id='MasaResimImg' src='res/avatarsaydam.png'></div>
								<div class='MasaNickDivDis'>
									<table class='MasaNickDivTable'><tr><td class='MasaNickDivTd'>
										<div id='MasaNickDiv' class='FontK'>&nbsp;</div>
										<div style='clear: both;'></div>
										<div class='MasaBotButonBg butonSari' style='display: inline-block;'>
											<div id='MasaButonBotArti' class='butonBotYatay butonText FontK'>&nbsp;Bot +&nbsp;</div>
											<div id='MasaButonBotEksi' class='butonBotYatay butonText FontK'>&nbsp;Bot -&nbsp;</div>
										</div>
									</td></tr></table>
								</div>
							</div>
						</div>
					</div>
				</td></tr><tr>
				<td style='text-align: center; vertical-align: middle; width: 1%;'>
					<div id='BatakCerceveSolDiv'>
						
						<div class='MasaNickSolDis'>
							<div id='MasaMobilSohbetSol' class='MasaMobilSohbet FontK Gizli GizliPC'>&nbsp;</div>
							<div id='MasaNickSol' class='MasaNickDikey MasaNickOrtak MasaNickArka'>
								<div id='MasaIsmarlaIconSolDiv' class='IconK Gizli'></div>
								<div id='MasaResimDiv'><img id='MasaResimImg' src='res/avatarsaydam.png'></div>
								<div class='MasaNickClear1'></div>
								<div class='MasaNickDivDis'>
									<table class='MasaNickDivTable'><tr><td class='MasaNickDivTd'>
										<div class='MasaNickStrDis'><div id='MasaNickDiv' class='FontK'>&nbsp;</div></div>
										<div class='MasaNickClear2'></div>
										<div class='MasaBotButonStrDis'>
											<div class='MasaBotButonBg butonSari' style='display: inline-block;'>
												<div id='MasaButonBotArti' class='butonText FontK'>&nbsp;Bot +&nbsp;</div>
												<div id='MasaButonBotEksi' class='butonText FontK'>&nbsp;Bot -&nbsp;</div>
											</div>
										</div>
									</td></tr></table>
								</div>
							</div>
							<div style='clear: both;'></div>
							<div class='BatakKartSayDis'><div id='BatakSolKartSay' class='OrtaFont'>0</div></div>
						</div>
					</div>
				</td>
				<td style='text-align: center; vertical-align: middle;'>
					<table style='width: 100%; height: 100%;'><tr>
						<td style='text-align: center; vertical-align: middle;'>
							<div class='BatakOrtaKartlarDis'>
								<div id='BatakAltKartSay' class='OrtaFont'>0</div>
								<div id="BatakSiraSizdeDiv" class="Gizli OrtaFont MasaRenkAktif">S�ra Sizde</div>
								<div id="MasaKacinciElDiv" class="Gizli KacinciElDiv OrtaFont"></div>
								<table style="width: 100%; height: 100%;"><tbody><tr><td style="text-align: center; vertical-align: middle;">
									<div id='BatakOrtaKartlar' class='BatakOrtaKartlar OrtaFont'>
										<div id='BatakOrtaKartUstDis'><div id='BatakOrtaKartUst' class='BatakJsOrtaKartUst BatakJsKartWH' style="background-image: url('resx/kart52/bosarka.png'); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
										<div id='BatakOrtaKartSagDis'><div id='BatakOrtaKartSag' class='BatakJsOrtaKartSag BatakJsKartWH' style="background-image: url('resx/kart52/bosarka.png'); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
										<div style='clear: both;'></div>
										<div id='BatakOrtaKartSolDis'><div id='BatakOrtaKartSol' class='BatakJsOrtaKartSol BatakJsKartWH' style="background-image: url('resx/kart52/bosarka.png'); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
										<div id='BatakOrtaKartAltDis'><div id='BatakOrtaKartAlt' class='BatakJsOrtaKartAlt BatakJsKartWH' style="background-image: url('resx/kart52/bosarka.png'); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
									</div>
								</td></tr></table>
							</div>
						</td></tr>
					</table>
				</td>
				<td style='text-align: center; vertical-align: middle; width: 1%;'>
					<div id='BatakCerceveSagDiv'>
						<div class='MasaNickSagDis'>
							<div id='MasaMobilSohbetSag' class='MasaMobilSohbet FontK Gizli GizliPC'>&nbsp;</div>
							<div id='MasaNickSag' class='MasaNickDikey MasaNickOrtak MasaNickArka'>
								<div id='MasaIsmarlaIconSagDiv' class='IconK Gizli'></div>
								<div id='MasaResimDiv'><img id='MasaResimImg' src='res/avatarsaydam.png'></div>
								<div class='MasaNickClear1'></div>
								<div class='MasaNickDivDis'>
									<table class='MasaNickDivTable'><tr><td class='MasaNickDivTd'>
										<div class='MasaNickStrDis'><div id='MasaNickDiv' class='FontK'>&nbsp;</div></div>
										<div class='MasaNickClear2'></div>
										<div class='MasaBotButonStrDis'>
											<div class='MasaBotButonBg butonSari' style='display: inline-block;'>
												<div id='MasaButonBotArti' class='butonText FontK'>&nbsp;Bot +&nbsp;</div>
												<div id='MasaButonBotEksi' class='butonText FontK'>&nbsp;Bot -&nbsp;</div>
											</div>
										</div>
									</td></tr></table>
								</div>
							</div>
							<div style='clear: both;'></div>
							<div class='BatakKartSayDis'><div id='BatakSagKartSay' class='OrtaFont'>0</div></div>
						</div>
					</div>
				</td>
			</tr><tr>
				<td colspan="3" style='text-align: center;'>
					<div class='BatakKartAlaniIc'>
						<div class='MasaNickAltDis'>
							<div id='MasaMobilSohbetAlt' class='MasaMobilSohbet FontK Gizli GizliPC'>&nbsp;</div>
							<div id='MasaNickAlt' class='MasaNickYatay MasaNickOrtak MasaNickArka'>
								<div id='MasaIsmarlaIconAltDiv' class='IconK Gizli'></div>
								<div id='MasaResimDiv'><img id='MasaResimImg' src='res/avatarsaydam.png'></div>
								<div class='MasaNickDivDis'>
									<table class='MasaNickDivTable'><tr><td class='MasaNickDivTd'>
										<div id='MasaNickDiv' class='FontK'>&nbsp;</div>
										<div style='clear: both;'></div>
										<div class='MasaBotButonBg butonSari' style='display: inline-block;'>
											<div id='MasaButonBotArti' class='butonBotYatay butonText FontK'>&nbsp;Bot +&nbsp;</div>
											<div id='MasaButonBotEksi' class='butonBotYatay butonText FontK'>&nbsp;Bot -&nbsp;</div>
										</div>
									</td></tr></table>
								</div>
							</div>
						</div>
						<div id='BatakCerceveAltDiv'>
							<div id='MasaIsmarlaIconDiv' class='IconO Gizli'></div>
						<div id="BatakAltKartDis">
								<div id="BatakAltKartKapla0" class="BatakKartKapla BatakKartGenel BatakUstKartIlk" style="visibility: visible;">
							    <div id="BatakAltKart0" class="BatakKartGenel BatakJsKartWH" style="background-image: url(&quot;resx/kart52/arkakirmizi.png?ver=<?php echo $Ver; ?>&quot;); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
								<div id="BatakAltKartKapla1" class="BatakKartKapla BatakKartGenel" style="visibility: visible;"><div id="BatakAltKart1" class="BatakKartGenel BatakJsKartWH" style="background-image: url(&quot;resx/kart52/arkakirmizi.png?ver=<?php echo $Ver; ?>&quot;); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
								<div id="BatakAltKartKapla2" class="BatakKartKapla BatakKartGenel" style="visibility: visible;"><div id="BatakAltKart2" class="BatakKartGenel BatakJsKartWH" style="background-image: url(&quot;resx/kart52/arkakirmizi.png?ver=<?php echo $Ver; ?>&quot;); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
								<div id="BatakAltKartKapla3" class="BatakKartKapla BatakKartGenel" style="visibility: visible;"><div id="BatakAltKart3" class="BatakKartGenel BatakJsKartWH" style="background-image: url(&quot;resx/kart52/arkakirmizi.png?ver=<?php echo $Ver; ?>&quot;); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
								<div id="BatakAltKartKapla4" class="BatakKartKapla BatakKartGenel" style="visibility: visible;"><div id="BatakAltKart4" class="BatakKartGenel BatakJsKartWH" style="background-image: url(&quot;resx/kart52/arkakirmizi.png?ver=<?php echo $Ver; ?>&quot;); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
								<div id="BatakAltKartKapla5" class="BatakKartKapla BatakKartGenel" style="visibility: visible;"><div id="BatakAltKart5" class="BatakKartGenel BatakJsKartWH" style="background-image: url(&quot;resx/kart52/arkakirmizi.png?ver=<?php echo $Ver; ?>&quot;); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
								<div style="clear: both;" class="BatakKartSatirD"></div>
								<div id="BatakAltKartKapla6" class="BatakKartKapla BatakKartGenel BatakAltKartIlk BatakAltKartJs" style="visibility: visible;"><div id="BatakAltKart6" class="BatakKartGenel BatakJsKartWH" style="background-image: url(&quot;resx/kart52/arkakirmizi.png?ver=<?php echo $Ver; ?>&quot;); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
								<div id="BatakAltKartKapla7" class="BatakKartKapla BatakKartGenel BatakAltKartJs" style="visibility: visible;"><div id="BatakAltKart7" class="BatakKartGenel BatakJsKartWH" style="background-image: url(&quot;resx/kart52/arkakirmizi.png?ver=<?php echo $Ver; ?>&quot;); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
								<div id="BatakAltKartKapla8" class="BatakKartKapla BatakKartGenel BatakAltKartJs" style="visibility: visible;"><div id="BatakAltKart8" class="BatakKartGenel BatakJsKartWH" style="background-image: url(&quot;resx/kart52/arkakirmizi.png?ver=<?php echo $Ver; ?>&quot;); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
								<div id="BatakAltKartKapla9" class="BatakKartKapla BatakKartGenel BatakAltKartJs" style="visibility: visible;"><div id="BatakAltKart9" class="BatakKartGenel BatakJsKartWH" style="background-image: url(&quot;resx/kart52/arkakirmizi.png?ver=<?php echo $Ver; ?>&quot;); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
								<div id="BatakAltKartKapla10" class="BatakKartKapla BatakKartGenel BatakAltKartJs" style="visibility: visible;"><div id="BatakAltKart10" class="BatakKartGenel BatakJsKartWH" style="background-image: url(&quot;resx/kart52/arkakirmizi.png?ver=<?php echo $Ver; ?>&quot;); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
								<div id="BatakAltKartKapla11" class="BatakKartKapla BatakKartGenel BatakAltKartJs" style="visibility: visible;"><div id="BatakAltKart11" class="BatakKartGenel BatakJsKartWH" style="background-image: url(&quot;resx/kart52/arkakirmizi.png?ver=<?php echo $Ver; ?>&quot;); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
								<div id="BatakAltKartKapla12" class="BatakKartKapla BatakKartGenel BatakAltKartJs" style="visibility: visible;"><div id="BatakAltKart12" class="BatakKartGenel BatakJsKartWH" style="background-image: url(&quot;resx/kart52/arkakirmizi.png?ver=<?php echo $Ver; ?>&quot;); background-size: 100% 100%; background-repeat: no-repeat; background-position: center center;">&nbsp;</div></div>
							</div>
						</div>
					</div>
				</td>
			</tr></table>
		</div>
		<div style='clear: both;'></div>
		<div id='MasaOkeyAlt' class='MasaOkeyAlt MasaOyunOrtakAlt'>
			<div id='MasaMesajContainer' class='OrtaFont MasaMesajContainer MobilGizle'>
				<div id='MasaYaziAlani' class='MasaArkaPanelYaziGorun'>
					<label class='SabitSagUst Hand'><input name='MasaScrollKaydir' id='MasaScrollKaydir' type='checkbox' class='OrtaFont' value='1'>Kayd�r</label>
					<div id='MasaYaziTahtasi' class='Mtr172'></div>
					<div id='YaziKutusuMasa' class='YaziKutusuGenel'>
						<div id='GulNesneDiv' class='Gizli SabitSagAlt SmileyClass'>&nbsp;</div>
						<div id='IsmarlaNesneDiv' class='Gizli SabitSagAlt SmileyClass'>&nbsp;</div>
						<div class='FormAyarLbl FGenX OrtaFont'>
							<div id='SalonNicklerSolButonDiv' class='butonMavi IconYazi butonIcon Gizli'>&nbsp;</div>
							<div id='TemizleButonDiv' class='butonMavi IconYaziB butonIcon'>&nbsp;</div>
								<div id='IsmarlaButonDiv' class='butonMavi IconYaziB butonIcon'>&nbsp;</div>
							<div id='ResuploadDiv' class='butonMavi IconYaziB butonIcon'>&nbsp;</div>
							<div id='GulButonDiv' class='butonMavi IconYaziB butonIcon'>&nbsp;</div>
							<div id='GonderButonDiv' class='butonKirmizi IconYaziB butonIcon'>&nbsp;</div>
							<div class='FGenXIc IconYaziTp'>
								<div id='GonderButonMobilDiv' class='butonMobilGonder butonKirmizi OrtaFont butonText'><table><tr><td>G�nder</td></tr></table></div>
<form>							
							<input type='text' id='MasaOkeyYaziInp' name='MasaOkeyYaziInp' class='Mtr23974 Mtr562 FGenY Mtr54 OrtaFont' autocomplete='off'>
							</form>
							</div>
						</div>
					</div>
				</div>
			</div>
			<div id='MasaNickContainer' class='MasaNickContainer MobilGizle'>
				<div id='MasaNickler'></div>
			</div>
		</div>
	</div>
</div>

<div class="modal fade OrtaFont" id="batakfiltremodal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Masa Filtrele</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
			<form>
				<div class='FormAyarLbl FGenX'><label>Oynanma : </label><div class='FGenXIc'>
					<select name='DlgBatakFltInpOynanmayan' id='DlgBatakFltInpOynanmayan' class='OrtaFont Hand Mtr54'>
						<option value='0'>Filtre Yok</option>
						<option value='1'>Oynanan Masalar</option>
						<option value='2'>Oynanmayan Masalar</option>
					</select>
				</div></div>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>D�ello : </label><div class='FGenXIc'>
					<select name='DlgBatakFltInpDuello' id='DlgBatakFltInpDuello' class='OrtaFont Hand Mtr54'>
						<option value='0'>Filtre Yok</option>
						<option value='1'>A��k</option>
						<option value='2'>Kapal�</option>
						
					</select>
				</div></div>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Oynanma H�z� : </label><div class='FGenXIc'>
					<select name='DlgBatakFltInpSpeed' id='DlgBatakFltInpSpeed' class='OrtaFont Hand Mtr54'>
						<option value='0'>Filtre Yok</option>
						<option value='1'>Normal</option>
						<option value='2'>H�zl�</option>
						<option value='3'>Yava�</option>
						
					</select>
				</div></div>
				<div style='clear: both;'></div>
							<div class='FormAyarLbl FGenX'><label>Masa Tipi : </label><div class='FGenXIc'>
					<select name='DlgBatakFltInpType' id='DlgBatakFltInpType' class='OrtaFont Hand Mtr54'>
						<option value='0'>Filtre Yok</option>
						<option value='1'>�haleli</option>
						<option value='2'>�hale Artt�rmal�</option>
						<option value='3'>�halesizler(Koz Ma�a)</option>
						
					</select>
				</div></div>
				<div style='clear: both;'></div>
			</form>
		</div>
      <div class="modal-footer">
	  <button  type="button" id='SalonMasaFiltreTmzlButonDiv1' class="btn btn-success">F. Temizle</button>
	   <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonKapat">Vazge�</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Tamam</button>
      </div>
    </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="yenibatakmasamodal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content" style="max-width:400px">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Yeni Masa A�</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      		<form>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgBatakInpOzelMasa' id='DlgBatakInpOzelMasa' type='checkbox' class='OrtaFont' value='0'> �zel Masa</label>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgOkeyInpRakipsizMasa' id='DlgOkeyInpRakipsizMasa' type='checkbox' class='OrtaFont' value='0'> Rakipsiz Masa (Bilgisayara Kar��)</label>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Ka� El : </label><div class='FGenXIc'>
					<select name='DlgBatakSlctKacEl' id='DlgBatakSlctKacEl' class='OrtaFont Hand Mtr54'></select></div>
				</div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Masa H�z� : </label><div class='FGenXIc'>
					<select name='DlgBatakSlctHiz' id='DlgBatakSlctHiz' class='OrtaFont Hand Mtr54'>
					<option value="0">Normal</option>
						<option value="2">H�zl�</option>
						<option value="1">Yava�</option>
							</select></div>
				</div>
				<div style='clear: both;'></div>
					<hr>
				<div style='clear: both;'></div>
				
					<div class='FormAyarLbl FGenX'><label>D�elo : </label><div class='FGenXIc'>
					<select name="DlgBatakSlctDuello" id="DlgBatakSlctDuello" class="OrtaFont Hand Mtr54">
						<option value="0">Kapal�</option>
							</select>
				</div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Bot Say�s� : </label><div class='FGenXIc'>
					<select name='DlgBatakSlctBotSayi' id='DlgBatakSlctBotSayi' class='OrtaFont Hand Mtr54'>
						<option value='0'>0</option>
						<option value='1'>1</option>
						<option value='2'>2</option>
					</select>
				</div></div>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Oyun T�r� : </label><div class='FGenXIc'>
					<select name='DlgBatakSlctBatakTipi' id='DlgBatakSlctBatakTipi' class='OrtaFont Hand Mtr54'>
						<option value='0'>�haleli</option>
						<option value='1'>�hale (Art�rmal�)</option>
						<option value='2'>�halesiz (Koz Ma�a)</option>
					</select>
				</div></div>
				<div style='clear: both;'></div>
								<div class='FormAyarLbl FGenX Gizli' id="Yanac"><label>Yan : </label><div class='FGenXIc'>
					<select name='DlgBatakSlctBatakYan' id='DlgBatakSlctBatakYan' class=' OrtaFont Hand Mtr54'>
						<option value='0'>Yans�z</option>
						<option value='1'>Yan 1</option>
						<option value='2'>Yan 2</option>
					</select>
				<div style='clear: both;'></div>
								
				</div></div>
				<hr>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgBatakInpSohbetAcik' id='DlgBatakInpSohbetAcik' class='OrtaFont' type='checkbox' value='3' checked> Sohbet A��k</label>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgBatakInpIzlAcik' id='DlgBatakInpIzlAcik' class='OrtaFont' type='checkbox' value='3' checked> �zleyiciye A��k</label>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label class='FormAyarLbl Hand'><input name='DlgBatakInpSifreliMasa' id='DlgBatakInpSifreliMasa' type='checkbox' class='OrtaFont' value='0'> �ifreli Masa : </label><div class='FGenXIc'>
					<input name='DlgBatakInpSifre' id='DlgBatakInpSifre' type='text' tabindex='3' class='OrtaFont FGenY Mtr54' value='' autocomplete='off' disabled>
				</div></div>
			</form>
		</div>
      <div class="modal-footer">
	   <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Vazge�</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Tamam</button>
      </div>
    </div>
  </div>
</div>
</div>
<div class="modal fade OrtaFont" id="modalBatakMasaAyar" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Masay� Ayarlar�</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<form>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgBatakInpAyarOzelMasa' id='DlgBatakInpAyarOzelMasa' class='OrtaFont' type='checkbox' value='0'> �zel Masa</label>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Ka� El : </label><div class='FGenXIc'>
					<select name='DlgBatakSlctAyarKacEl' id='DlgBatakSlctAyarKacEl' class='OrtaFont Hand Mtr54'></select></div>
				</div>
				<div style='clear: both;'></div>
				<div class='FormAyarLbl FGenX'><label>Oyun T�r� : </label><div class='FGenXIc'>
					<select name='DlgBatakSlctAyarBatakTipi' id='DlgBatakSlctAyarBatakTipi' class='OrtaFont Hand Mtr54'>
						<option value='0'>�haleli</option>
						<option value='1'>�haleli (Art�rmal�)</option>
						<option value='2'>�halesiz (Koz Ma�a)</option>
					</select>
				</div></div>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgBatakInpAyarSohbetAcik' id='DlgBatakInpAyarSohbetAcik' class='OrtaFont' type='checkbox' value='3' checked> Sohbet A��k</label>
				<div style='clear: both;'></div>
				<label class='FormAyarLbl FGenY Hand'><input name='DlgBatakInpAyarIzlAcik' id='DlgBatakInpAyarIzlAcik' class='OrtaFont' type='checkbox' value='3' checked> �zleyiciye A��k</label>
				<div style='clear: both;'></div>
				<div id='DlgButonSifreBelirle' class='FormAyarLbl FGenY butonYesil butonText'>Masay� �ifrele</div>
				<div style='clear: both;'></div>
				<div id='DlgButonSifreDegistir' class='Gizli FGenY50 butonYesil butonText'>�ifre De�i�tir</div>
				<div id='DlgButonSifreKaldir' class='Gizli FGenY50Mr butonYesil butonText'>�ifreyi Kald�r</div>
			</form>
		</div>
      </div>
      <div class="modal-footer">
	  <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Kapat</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Kaydet</button>
      </div>
    </div>
  </div>
</div>
</div>
<div class="modal fade OrtaFont" id="modalBatakSkor" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content" style="width:fit-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Skorlar</h6>
		<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
        </div>
      <div class="modal-body">
      <div id="description"></div>
      </div>
       </div>
  </div>
</div>
<div id='DialogGenelYardim' class='Gizli OrtaFont SDlgOrtak'>
	<table><tr><td><div class='SDlgOrtakIc SDlgMavi'>
		<div id='DlgBaslikKapla'>
			<div id='DlgButonKapat' class='butonSari butonText FontK'>X</div>
			<div id='DlgBaslikStr'>&nbsp;</div>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgIcerikDiv'><iframe id='DlgIcerikFrm'></iframe></div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonTamam' class='butonSari butonText defButon'>Tamam</div>
		</div>
	</div></td></tr></table>
</div>
<div id='DialogOyunBitir' class='Gizli OrtaFont SDlgOrtak'>
	<table><tr><td><div class='SDlgOrtakIc SDlgKirmizi'>
		<div id='DlgBaslikKapla'>
			<div id='DlgButonKapat' class='butonMavi butonText FontK'>X</div>
			<div id='DlgButonYardim' class='butonYesil butonText FontK'>Yard�m</div>
			<div id='DlgBaslikStr'>&nbsp;</div>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgIcerikDiv'>&nbsp;</div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonEvet' class='butonSari butonText defButon'>Evet</div>
			<div id='DlgButonHayir' class='butonMavi butonText'>Hay�r</div>
		</div>
	</div></td></tr></table>
</div>
<div id='DialogSalonSonMesajlar' class='Gizli OrtaFont SDlgOrtak'>
	<table><tr><td><div class='SDlgOrtakIc SDlgMavi'>
		<div id='DlgBaslikKapla'>
			<div id='DlgButonKapat' class='butonSari butonText FontK'>X</div>
			<div id='DlgBaslikStr'>Son Salon Mesajlar�</div>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgIcerikDiv'>
			<div class='DialogSalonSonMesajlarInpDiv1 FGenY33'><input type='text' id='SalonSonMsgNickInp' name='SalonSonMsgNickInp' class='FGenY InpFiltrele Mtr54 OrtaFont' tabindex='-1' autocomplete='off'></div>
			<div class='DialogSalonSonMesajlarInpDiv1 FGenY33'><input type='text' id='SalonSonMsgYaziInp' name='SalonSonMsgYaziInp' class='FGenY InpFiltrele Mtr54 OrtaFont' tabindex='-1' autocomplete='off'></div>
			<div class='DialogSalonSonMesajlarInpDiv2 FGenY34Mr'><div id='DlgButonTemizle' class='FGenY butonSari butonText defButon'>Temizle</div></div>
			<div style='clear: both;'></div>
			<div name="SalonSonMsgTxt" id="SalonSonMsgTxt" class="Secilebilir"></div>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonTamam' class='butonSari butonText defButon'>Tamam</div>
		</div>
	</div></td></tr></table>
</div>
<div id='DialogSalonSonMasaPuanlar' class='Gizli OrtaFont SDlgOrtak'>
	<table><tr><td><div class='SDlgOrtakIc SDlgMavi'>
		<div id='DlgBaslikKapla'>
			<div id='DlgButonKapat' class='butonSari butonText FontK'>X</div>
			<div id='DlgBaslikStr'>Son Masa Puanlar�</div>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgIcerikDiv'>
			<div class='DialogSalonSonMasaPuanlarInpDiv1 FGenY67'><input type='text' id='SalonSonMsPuanYaziInp' name='SalonSonMsPuanYaziInp' class='FGenY InpFiltrele Mtr54 OrtaFont' tabindex='-1' autocomplete='off'></div>
			<div class='DialogSalonSonMasaPuanlarInpDiv2 FGenY33Mr'><div id='DlgButonTemizle' class='FGenY butonSari butonText defButon'>Temizle</div></div>
			<div style='clear: both;'></div>
			<div name="SalonSonMsPuanTxt" id="SalonSonMsPuanTxt" class="Secilebilir"></div>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonTamam' class='butonSari butonText defButon'>Tamam</div>
		</div>
	</div></td></tr></table>
</div>
<div id='DialogCekilisSonucListe' class='Gizli OrtaFont SDlgOrtak'>
	<table><tr><td><div class='SDlgOrtakIc SDlgMavi'>
		<div id='DlgBaslikKapla'>
			<div id='DlgButonKapat' class='butonSari butonText FontK'>X</div>
			<div id='DlgBaslikStr'>�ekili� - S�ral� Tam Liste</div>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgIcerikDiv'>
			<div name="SiraliListeTxt" id="SiraliListeTxt" class="Secilebilir"></div>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonTamam' class='butonSari butonText defButon'>Listeyi Kapat</div>
		</div>
	</div></td></tr></table>
</div>

<div class="modal fade OrtaFont" id="hakkindamodal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik"></h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">&nbsp;</div>
      </div>
      <div class="modal-footer">
	  <button type="button" class="btn btn-primary" id="DlgButonTamam">Tamam</button>
      </div>
    </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="modalHazirMsgSalon" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik"></h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
	  <select class="FGenY OrtaFont" id="SlctHgMsg" size="15" style="height: auto !important; border: 1px solid;"></select>
	  &nbsp;</div>
      </div>
      <div class="modal-footer">
	  <div id='DlgButonTamam' class='butonSari butonText defButon'>Tamam</div>
	<div id='DlgButonIptal' class='btn btn-primary butonText defButon'>Vazge�</div>
      </div>
    </div>
  </div>
</div>


<div class="modal fade OrtaFont" id="modalNickSalonTekTik" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik"></h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<div id='DlgIcerikStr'>
				<div id='DlgButonOzeleGit' class='btn btn-primary butonText OrtaFont'>�zele Git</div>
				<div style='clear: both;'></div>
				<div id='DlgButonTabYap1' class='btn btn-primary butonText OrtaFont'>Tab (Yaz� Sonuna)</div>
				<div style='clear: both;'></div>
				<div id='DlgButonTabYap2' class='btn btn-primary butonText OrtaFont'>Tab (Yaz�y� Sil)</div>
				<div style='clear: both;'></div>
				<div id='DlgButonHosgeldiniz' class='btn btn-primary butonText OrtaFont'>Haz�r Mesajlar</div>
			</div>
		</div>
      </div>
      <div class="modal-footer">
	 	<div id='DlgButonIptal' class='btn btn-danger butonText defButon'>Vazge�</div>
      </div>
    </div>
  </div>
</div>



<div id='modalAdminYardim' class='Gizli OrtaFont'>
	<table><tr><td><div>
		<div id='Mtr25'>
			<div id='DlgButonKapat' class='butonSari butonText FontK'>X</div>
			<div id='modalbaslik'>&nbsp;</div>
		</div>
		<div style='clear: both;'></div>
		<div id="description"><iframe id='DlgIcerikFrm'></iframe></div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonTamam' class='butonSari butonText defButon'>Tamam</div>
		</div>
	</div></td></tr></table>
</div>

<!-- Modal -->
<div class="modal fade FontB" id="gecismodal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-body" style="text-align:center;">
	  <div id='icerik'>&nbsp;</div>
      <div class='bekle'>
				<div class="spinner-border text-dark" style="width: 2rem; height: 2rem; margin-top: 15px" role="status"></div>
			</div>
      </div>
      
    </div>
  </div>
</div>


<div class="modal fade OrtaFont" id="gifsendmodal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Resim G�nder</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <form id="upload_form" action="<?php echo @$Ayarlar["FrameBase"];?>php/file_test.php" method="post" enctype="multipart/form-data" >
				<div class='FormAyarLbl FGenX'><div class='FGenXIc'>
					<div id="resvalue"></div>
					<div style='clear: both;'></div>
					<input name='file' id='ResUploadF' type='file' class='IconKodDivH OrtaFont FGenY Mtr54 Gizli' value='' accept="image/*" >
					<input type='hidden' id='msf' name='msf' value=''/>
					<input type='hidden' id='hedef' name='hedef' value=''/>
					<input type='hidden' id='target' name='target' value=''/>
					<input type="button" id="ressec" class="btn btn-success" value="Resim Se�">
				</div></div>
				<div style='clear: both;'></div>
			</form>
      </div>
      <div class="modal-footer">
	   <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Vazge�</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Tamam</button>
      </div>
    </div>
  </div>
</div>


<div class="modal fade OrtaFont" id="extramodal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik"></h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">&nbsp;</div>
      </div>
      <div class="modal-footer">
	  <button type="button" class="btn btn-secondary" id="DlgButonNegatif">Negatif</button>
        <button type="button" class="btn btn-primary" id="DlgButonPozitif">Pozitif</button>
      </div>
    </div>
  </div>
</div>

<div class="modal fade OrtaFont" id="modalengellist" tabindex="-1" aria-hidden="true" >
  <div class="modal-dialog">
    <div class="modal-content" style="width:100% !important;">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Engel Listeniz</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<div id='EngelNickContainer'>
				<div id='EngelNickler'></div>
			</div>
		</div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-primary" id="DlgButonIptal">Tamam</button>
		<button type="button" class="btn btn-primary" id="DlgButonTamam">Kald�r</button>
      </div>
    </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="alertmodal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik"></h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">&nbsp;</div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Tamam</button>
      </div>
    </div>
  </div>
</div>


<div class="modal fade OrtaFont" id="guestloginmodal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="exampleModalLabel">Misafir Giri�i</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <form>
		<div class='Mtr5653 FGenY'>
				<div>Cinsiyetiniz : </div>
				<label class='Hand'><input name='DlgMisafirCins' id='DlgMisafirCins1' class='OrtaFont' type='radio' value='1' tabindex='1' checked>Bay</label>
				<label class='Hand'><input name='DlgMisafirCins' id='DlgMisafirCins2' class='OrtaFont' type='radio' value='2' tabindex='2'>Bayan</label>
			</div>
		<div class='FGenY'>
		<div class='FGenY25 Mtr54Text'>G�venlik :</div>
		<div class='FGenY75Mr'>
			<div class="FGenY fbox">
			<div style="float:left;width:65%">
		<input type="number" class="FGenY" placeholder='G�venlik Kodu' name="DlgMisafirKod" id="DlgMisafirKod" value='' autocomplete='off'\>
		</div>
		<div style="float:left;width:30%">
			<div style='margin-right: 5px;' id='DlgMisafirDogrulaImg' class='Mtr24 Mtr987'>&nbsp;</div>
			</div>
			<div style="float:left;width:5%">
			<span class="bi bi-arrow-repeat css-icon" id='DlgMisafirButonDegis' tooltip="Kodu Yenile" style="cursor:pointer;"></span>
			</div>
			</div>
			</div>
			</div>
			</form>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonKapat">Kapat</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Giri� Yap</button>
      </div>
    </div>
  </div>
</div>

<div class="modal fade OrtaFont" id="fbloginmodal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="exampleModalLabel">Facebook Giri�i</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <form>
			<div class='FGenY'>
			<div class='FGenY25 Mtr54Text'>G�venlik :</div>
			<div class='FGenY75Mr'>
				<div class="FGenY fbox">
				<div style="float:left;width:65%">
			<input type="number" class="FGenY" placeholder='G�venlik Kodu' name="DlgFacebookKod" id="DlgFacebookKod" value='' autocomplete='off'\>
			</div>
			<div style="float:left;width:30%">
			<div style='margin-right: 5px;' id='DlgFacebookDogrulaImg' class='Mtr24 Mtr987'>&nbsp;</div>
			</div>
			<div style="float:left;width:5%">
			<span class="bi bi-arrow-repeat css-icon" id='DlgFacebookButonDegis' style="cursor:pointer;" tooltip="Kodu Yenile"></span>
			</div>
			</div>
			</div>
			</div>
			</form>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Kapat</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Giri� Yap</button>
      </div>
    </div>
  </div>
</div>

<div class="modal fade OrtaFont" id="modalgamesetting" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="exampleModalLabel">Oyun Ayarlar�</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<form id="gameSettingsForm" class="mtr-settings-form">
    <div class='FormAyarGroup'>
        <div class='FormAyarLbl FGenX'><label>�zel Mesajlar : </label>
            <div class='FGenXIc'>
                <select name='gameozelset' id='gameozelset' class='OrtaFont Hand Mtr54'>
                    <option value='0'>Herkese A��k</option>
                    <option value='2'>Sadece Arkada�lar</option>
                    <option value='1'>Herkese Kapal�</option>
                </select>
            </div>
        </div>

        <div class='FormAyarLbl FGenX'><label>Oyun Daveti : </label>
            <div class='FGenXIc'>
                <select name='gamedavetset' id='gamedavetset' class='OrtaFont Hand Mtr54'>
                    <option value='0'>Herkese A��k</option>
                    <option value='2'>Sadece Arkada�lar</option>
                    <option value='1'>Herkese Kapal�</option>
                </select>
            </div>
        </div>
    </div>

    <hr class="form-divider">

    <div class='FormAyarGroup'>
        <div class='FormAyarLbl FGenX'><label>Oyun ��i Sesler : </label>
            <div class='FGenXIc'>
                <select name='gamesesset' id='gamesesset' class='OrtaFont Hand Mtr54'>
                    <option value='0'>A��k</option>
                    <option value='1'>Kapal�</option>
                </select>
            </div>
        </div>

        <div class='FormAyarLbl FGenX'><label>Radyo Otomatik : </label>
            <div class='FGenXIc'>
                <select name='gameradyoset' id='gameradyoset' class='OrtaFont Hand Mtr54'>
                    <option value='1'>A��k</option>
                    <option value='0'>Kapal�</option>
                </select>
            </div>
        </div>

        <div class='FormAyarLbl FGenX'><label>Lobi GIF'leri : </label>
    <div class='FGenXIc'>
        <select name='gamegifset' id='gamegifset' class='OrtaFont Hand Mtr54'>
            <option value='1'>A��k (G�ster)</option>
            <option value='0'>Kapal� (G�sterme)</option>
        </select>
    </div>
</div>
    </div>

    <hr class="form-divider">

    <div class='FormAyarGroup'>
        <div class='FormAyarLbl FGenX'><label>�ift T�klama : </label>
            <div class='FGenXIc'>
                <select name='gamecifttikset' id='gamecifttikset' class='OrtaFont Hand Mtr54'>
                    <option value='0'>A��k</option>
                    <option value='1'>Kapal�</option>
                </select>
            </div>
        </div>

        <div class='FormAyarLbl FGenX'><label>Yaz� Boyutu : </label>
            <div class='FGenXIc'>
                <select name='gameyaziset' id='gameyaziset' class='OrtaFont Hand Mtr54'>
                    <option value='0'>�ok K���k</option>
                    <option value='1'>K���k</option>
                    <option value='2'>Orta</option>
                    <option value='3'>B�y�k</option>
                    <option value='4'>�ok B�y�k</option>
                </select>
            </div>
        </div>
    </div>
</form>
		</div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Kapat</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">G�ncelle</button>
      </div>
    </div>
  </div>
</div>

<div class="modal fade OrtaFont" id="modalcolorsetting" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="exampleModalLabel">Renk Ayarlar�</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<form>
			<div class='FormAyarLbl FGenX'><label>Nick Rengi : </label>
				<div class='FGenXIc'>
					<select name='DlgInpNickRenk' id='DlgInpNickRenk' class='OrtaFont Hand Mtr54' onchange="Nrenkdegis()"></select>
				</div></div>
			<div style='clear: both;'></div>
			<div class='FormAyarLbl FGenX'><label>Yaz� Rengi : </label>
				<div class='FGenXIc'>
					<select name='DlgInpYaziRenk' id='DlgInpYaziRenk' class='OrtaFont Hand Mtr54' onchange="Yrenkdegis()"></select>
				</div></div>
				<div style='clear: both;'></div>
				<hr>
				<div style='clear: both;'></div>
				<div class='FGenXIc'>
				<div style="background-color:white;height:20px;"><span id="nickden"></span><span id="yaziden"></span></div>
				</div>
				</form>
		</div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Kapat</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">G�ncelle</button>
      </div>
    </div>
  </div>
</div>

<div class="modal fade OrtaFont" id="modaliconmasa" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="exampleModalLabel">Masa G�rselleri</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<form>
			<div class='FormAyarLbl FGenX'><label>Masa G�rseli : </label>
				<div class='FGenXIc'>
					<select name='DlgInpMasaGorsel' id='DlgInpMasaGorsel' class='OrtaFont Hand Mtr54' onchange="Mgorseldegis()"></select>
				</div></div>
			<div style='clear: both;'></div>
			<div style='clear: both;'></div>
				<hr>
				<div class='FGenXIc'>
				<div ><img id="masaden" src='' style="width:100px;height:100px" class="Gizli">
				<br><div id="meaj" style="color:red"></div>
				</div>
				</div>
				</form>
		</div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Kapat</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">G�ncelle</button>
      </div>
    </div>
  </div>
</div>

<div class="modal fade OrtaFont" id="modalpasswordsetting" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="exampleModalLabel">�ifre ��lemleri</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<form>
			<div class='FGenY33 Mtr54Text'>Yeni �ifreniz :</div>
			<div class='FGenY67Mr'>
				<input name='DlgInpYeniSifre' id='DlgInpYeniSifre' type='password' tabindex='12' class='OrtaFont FGenY Mtr54' value='' autocomplete='off'>
			</div>
			<div style='clear: both;'></div>
			<div class='FGenY33 Mtr54Text'>Yeni �ifre (Tekrar) :</div>
			<div class='FGenY67Mr'>
				<input name='DlgInpYeniSifreTkrr' id='DlgInpYeniSifreTkrr' type='password' tabindex='13' class='OrtaFont FGenY Mtr54' value='' autocomplete='off'>
			</div>
			</form>
		</div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Kapat</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">G�ncelle</button>
      </div>
    </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="modalprofilsetting" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="exampleModalLabel">Profil Ayarlar�</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<form>
			<div class='FGenY25 Mtr54Text'>E-Mail :</div>
			<div class='FGenY75Mr'>
				<div class='FGenY'>
					<input name='DlgInpMail' id='DlgInpMail' type='text' tabindex='11' class='OrtaFont FGenY Mtr54' value='' autocomplete='on'>
				</div>
				
			</div>
			<div style='clear: both;'></div>
			<div class='FGenY25 Mtr54Text'>�lke :</div>
			<div class='FGenY75Mr'>
			<div class='FGenY'>
					<select name='DlgInpUlke' id='DlgInpUlke' tabindex='5' class='OrtaFont FGenY Mtr54'>&nbsp;</select>	
				</div>
			</div>
			<div style='clear: both;'></div>
			<div class='FGenY25 Mtr54Text'>Cinsiyet :</div>
			<div class='FGenY75Mr'>
				<div class='FGenY'>
					<select name='DlgInpCinsiyet' id='DlgInpCinsiyet' tabindex='10' class='OrtaFont FGenY Mtr54'>
						<option value='0'>Cinsiyet</option>
						<option value='1'>Bay</option>
						<option value='2'>Bayan</option>
					</select>
				</div>
				
			</div>
			</form>
		
		</div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Kapat</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">G�ncelle</button>
      </div>
    </div>
  </div>
</div>

<div class="modal fade OrtaFont" id="modalavatarsetting" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="exampleModalLabel">Avatar Ayarlar�</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
	<div id='DlgSayfaAvatarIslem'>&nbsp;</div>				
		</div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Kapat</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">G�ncelle</button>
      </div>
    </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="onaymodal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik"></h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">&nbsp;</div>
      </div>
      <div class="modal-footer">
	  <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonHayir">Hay�r</button>
        <button type="button" class="btn btn-primary" id="DlgButonEvet">Evet</button>
      </div>
    </div>
  </div>
</div>
<!-- Modal Sonu-->
<div id='modalFaceSifre' class='Gizli OrtaFont'>
	<div class='DivOrtala'>
		<div id='Mtr25'>
			<div id='DlgButonKapat' class='butonText FontB'><i class="bi bi-x-circle-fill css-icon" style="color:red;"></i></div>
			<div id='modalbaslik'>�ifre Belirle</div>
		</div>
		<div style='clear: both;'></div>
		<div id="description">
			<div id='modaSifreEksikStr' class='FontK'>&nbsp;</div>
			<div style='clear: both;'></div>
			<form>
				<div class='FGenY'>
					<div id='DlgFaceSifreCinsDiv' class='FGenY'>
						<div class='FGenY33 Mtr54Text'>Cinsiyetiniz :</div>
						<div class='Mtr5652 FGenY67Mr'>
							<label class='Hand'><input name='DlgFaceSifreCins' id='DlgFaceSifreCins1' class='OrtaFont' type='radio' value='1' tabindex='1' checked>Bay</label>
							<label class='Hand'><input name='DlgFaceSifreCins' id='DlgFaceSifreCins2' class='OrtaFont' type='radio' value='2' tabindex='2'>Bayan</label>
						</div>
					</div>
					<div style='clear: both;'></div>
					<div id='DlgFaceSifreSifreDiv' class='FGenY'>
						<div class='FGenY33 Mtr54Text'>�ifreniz :</div>
						<div class='FGenY67Mr'>
						<div class="FGenY fbox">
			<div style="float:left;width:95%">
							<input name='DlgFaceSifreYeniSifre' id='DlgFaceSifreYeniSifre' type='password' tabindex='12' class='OrtaFont FGenY Mtr54' value='' autocomplete='off'>
						</div>
						<div style="float:left;width:5%">
			<span class="bi bi-eye-fill passeye css-icon"  style="cursor:pointer;" tooltip="�ifreyi G�ster"></span>
			<span class="bi bi-eye-slash-fill passeyes css-icon"  style="cursor:pointer;display:none;" tooltip="�ifreyi Gizle"></span>
			</div>
			</div>
			</div>
						<div style='clear: both;'></div>
						<div class='FGenY33 Mtr54Text'>�ifre (Tekrar) :</div>
						<div class='FGenY67Mr'>
						<div class="FGenY fbox">
			<div style="float:left;width:95%">
							<input name='DlgFaceSifreYeniSifreTkrr' id='DlgFaceSifreYeniSifreTkrr' type='password' tabindex='13' class='OrtaFont FGenY Mtr54' value='' autocomplete='off'>
						</div>
						<div style="float:left;width:5%">
			<span class="bi bi-eye-fill passeye css-icon"  style="cursor:pointer;" tooltip="�ifreyi G�ster"></span>
			<span class="bi bi-eye-slash-fill passeyes css-icon"  style="cursor:pointer;display:none;" tooltip="�ifreyi Gizle"></span>
			</div>
			</div>
			</div>
					</div>
				</div>
			</form>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv' >
		<div id='DlgButonTamam' class='butonText defButon btn btn-primary rounded-pill px-5'>Tamam</div>
		</div>
	</div>
</div>





<div class="modal fade OrtaFont" id="modalIsmarlaNick" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content" >
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik"></h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<div id='descriptionStr' class='FontK'>&nbsp;</div>
			<div id='descriptionStr2'>&nbsp;</div>
		</div>
      </div>
      <div class="modal-footer">
	  <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Vazge�</button>
          </div>
    </div>
  </div>
</div>





<div class="modal fade OrtaFont" id="modalOnlineDurumDegis" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik"></h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<div id='description1' class='FontK'>&nbsp;</div>
			<div id='description2'>
				<select class="FGenY OrtaFont" id="SlctDrmMsg" size="15" style="height: auto !important; border: 1px solid;"></select>
			</div>
		</div>
      </div>
      <div class="modal-footer">
	  <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Vazge�</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Tamam</button>
      </div>
    </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="modalTekrarBaglan" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Ba�lant� Koptu</h6>
        </div>
      <div class="modal-body">
      <div id="description">&nbsp;</div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Tekrar Ba�lan</button>
      </div>
    </div>
  </div>
</div>
<div class="modal fade OrtaFont" id="modalInput" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik"></h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<form>
				<div id='DlgInputDiv' class='FGenY Mtr54Text'>Giri� :</div>
				<input name='DlgInputStr' id='DlgInputStr' type='text' tabindex='1' class='OrtaFont FGenY Mtr54' value='' autocomplete='off'>
			</form>
		</div>
      </div>
      <div class="modal-footer">
	  <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Kapat</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Tamam</button>
      </div>
    </div>
  </div>
</div>

<div class="modal fade OrtaFont" id="modalInputSureli" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik"></h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<form>
				<div id='DlgInputDiv' class='FGenY25 Mtr54Text'>Sebep :</div>
				<div class='FGenY75Mr'>
					<input name='DlgInputSureStr' id='DlgInputSureStr' type='text' tabindex='1' class='OrtaFont FGenY Mtr54' value='' autocomplete='off'>
				</div>
				<div style='clear: both;'></div>
				<div class='FGenY25 Mtr54Text'>Tarih :</div>
				<div class='FGenY75Mr'>
					<input name='DlgInputSureTarih' id='DlgInputSureTarih' type='text' tabindex='2' class='OrtaFont FGenY Mtr54' value='' autocomplete='off'>
				</div>
				<div style='clear: both;'></div>
				<div class='FGenY25 Mtr54Text'>Saat :</div>
				<div class='FGenY75Mr'>
					<input name='DlgInputSureSaat' id='DlgInputSureSaat' type='text' tabindex='3' class='OrtaFont FGenY Mtr54' value='' autocomplete='off'>
				</div>
			</form>
		</div>
      </div>
      <div class="modal-footer">
	  <button type="button" class="btn btn-secondary" data-bs-dismiss="modal" id="DlgButonIptal">Kapat</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Tamam</button>
      </div>
    </div>
  </div>
</div>

<div id='modalBilgiGoster' class='Gizli OrtaFont'>
	<table><tr><td><div class='SDlgYesil'>
		<div id='Mtr25'>
			<div id='DlgButonKapat' class='btn btn-primary butonText FontK'>X</div>
			<div id='modalbaslik'>&nbsp;</div>
		</div>
		<div style='clear: both;'></div>
		<div id="description">
			<input name='DlgBilgiGosterStr' id='DlgBilgiGosterStr' type='text' tabindex='1' class='OrtaFont FGenY Mtr54' value='' autocomplete='off' readonly>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonIptal' class='butonSari butonText'>Kapat</div>
		</div>
	</div></td></tr></table>
</div>
<div id='modalGoldYetki' class='Gizli OrtaFont'>
	<table><tr><td><div class='SDlgYesil'>
		<div id='Mtr25'>
			<div id='DlgButonKapat' class='btn btn-primary butonText FontK'>X</div>
			<div id='modalbaslik'>&nbsp;</div>
		</div>
		<div style='clear: both;'></div>
		<div id="description">
			<form>
				<div id='DlgGoldYetkiDiv' class='FGenY25 Mtr54Text'>Giri� :</div>
				<div class='FGenY75Mr'>
					<input name='DlgGoldYetkiStr' id='DlgGoldYetkiStr' type='text' tabindex='1' class='OrtaFont FGenY Mtr54' value='' autocomplete='off'>
				</div>
				<div style='clear: both;'></div>
				<div id='DlgGoldYetkiSeviyeDiv' class='FormAyarLbl FGenX'><label class='FGenY25'>Seviye : </label><div class='FGenXIc'>
					<select name='DlgGoldYetkiSlctSeviye1' id='DlgGoldYetkiSlctSeviye1' class='OrtaFont Hand Mtr54'></select></div>
				</div>
			</form>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonTamam' class='butonSari butonText defButon'>Tamam</div>
			<div id='DlgButonIptal' class='btn btn-primary butonText defButon'>Vazge�</div>
		</div>
	</div></td></tr></table>
</div>
<div id='modalGoldYetkiSureli' class='Gizli OrtaFont'>
	<table><tr><td><div class='SDlgYesil'>
		<div id='Mtr25'>
			<div id='DlgButonKapat' class='btn btn-primary butonText FontK'>X</div>
			<div id='modalbaslik'>&nbsp;</div>
		</div>
		<div style='clear: both;'></div>
		<div id="description">
			<form>
				<div id='DlgGoldYetkiDiv' class='FGenY25 Mtr54Text'>Notunuz :</div>
				<div class='FGenY75Mr'>
					<input name='DlgGoldYetkiSureStr' id='DlgGoldYetkiSureStr' type='text' tabindex='1' class='OrtaFont FGenY Mtr54' value='' autocomplete='off'>
				</div>
				<div style='clear: both;'></div>
				<div id='DlgGoldYetkiSeviyeDiv' class='FormAyarLbl FGenX'><label class='FGenY25'>Seviye : </label><div class='FGenXIc'>
					<select name='DlgGoldYetkiSlctSeviye2' id='DlgGoldYetkiSlctSeviye2' class='OrtaFont Hand Mtr54'></select></div>
				</div>
				<div style='clear: both;'></div>
				<div class='FGenY25 Mtr54Text'>Tarih :</div>
				<div class='FGenY75Mr'>
					<input name='DlgGoldYetkiSureTarih' id='DlgGoldYetkiSureTarih' type='text' tabindex='2' class='OrtaFont FGenY Mtr54' value='' autocomplete='off'>
				</div>
				<div style='clear: both;'></div>
				<div class='FGenY25 Mtr54Text'>Saat :</div>
				<div class='FGenY75Mr'>
					<input name='DlgGoldYetkiSureSaat' id='DlgGoldYetkiSureSaat' type='text' tabindex='3' class='OrtaFont FGenY Mtr54' value='' autocomplete='off'>
				</div>
			</form>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonTamam' class='butonSari butonText defButon'>Tamam</div>
			<div id='DlgButonIptal' class='btn btn-primary butonText defButon'>Vazge�</div>
		</div>
	</div></td></tr></table>
</div>
<div class="modal fade OrtaFont" id="modalMasaDavet" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Oyuna Davet Et</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<div id='DavetNickContainer'>
				<div id='DavetNickler'></div>
			</div>
		</div>
      </div>
      <div class="modal-footer">
	  <button type="button" class="btn btn-primary" id="DlgButonIptal">Tamam</button>
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Davet Et</button>
      </div>
    </div>
  </div>
</div>

<div class="modal fade OrtaFont" id="modalMasaBan" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h6 class="modal-title" id="modalbaslik">Masa Banlar�</h6>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close" id='DlgButonKapat'></button>
      </div>
      <div class="modal-body">
      <div id="description">
			<div id='MasaBanNickContainer'>
				<div id='MasaBanNickler'></div>
			</div>
		</div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-primary" id="DlgButonTamam">Ban� Kald�r</button>
		<div id='DlgButonIptal' class='butonSari butonText'>Tamam</div>
      </div>
    </div>
  </div>
</div>


<div id='modalEngeller' class='Gizli OrtaFont'>
	<table><tr><td><div class='SDlgKirmizi'>
		<div id='Mtr25'>
			<div id='DlgButonKapat' class='btn btn-primary butonText FontK'>X</div>
			<div id='modalbaslik'>Engel Listeniz</div>
		</div>
		<div style='clear: both;'></div>
		<div id="description">
			<div id='EngelNickContainer'>
				<div id='EngelNickler'></div>
			</div>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonTamam' class='btn btn-primary butonText defButon'>Engeli Kald�r</div>
			<div id='DlgButonIptal' class='butonSari butonText'>Tamam</div>
		</div>
	</div></td></tr></table>
</div>


<div id='modalNickMasaTekTik' class='Gizli OrtaFont'>
	<table><tr><td><div class='SDlgKirmizi'>
		<div id='Mtr25'>
			<div id='DlgButonKapat' class='btn btn-primary butonText FontK'>X</div>
			<div id='modalbaslik'>&nbsp;</div>
		</div>
		<div style='clear: both;'></div>
		<div id="description">
			<div id='DlgIcerikStr'>
				<div id='DlgButonOzeleGit' class='btn btn-primary butonText OrtaFont'>�zele Git</div>
				<div style='clear: both;'></div>
				<div id='DlgButonTabYap1' class='btn btn-primary butonText OrtaFont'>Tab (Yaz� Sonuna)</div>
				<div style='clear: both;'></div>
				<div id='DlgButonTabYap2' class='btn btn-primary butonText OrtaFont'>Tab (Yaz�y� Sil)</div>
				<div style='clear: both;'></div>
				<div id='DlgButonHosgeldiniz' class='btn btn-primary butonText OrtaFont'>Haz�r Mesajlar</div>
			</div>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonIptal' class='butonSari butonText defButon'>Vazge�</div>
		</div>
	</div></td></tr></table>
</div>
<div id='modalHazirMsgSalonNick' class='Gizli OrtaFont'>
	<table><tr><td><div class='SDlgKirmizi'>
		<div id='Mtr25'>
			<div id='DlgButonKapat' class='btn btn-primary butonText FontK'>X</div>
			<div id='modalbaslik'>&nbsp;</div>
		</div>
		<div style='clear: both;'></div>
		<div id="description">
			<div id='DlgIcerikStr' class='FontK'>&nbsp;</div>
			<div id='DlgIcerikStr2'>
				<select class="FGenY OrtaFont" id="SlctHgMsg" size="15" style="height: auto !important; border: 1px solid;"></select>
			</div>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonTamam' class='butonSari butonText defButon'>Tamam</div>
			<div id='DlgButonIptal' class='btn btn-primary butonText defButon'>Vazge�</div>
		</div>
	</div></td></tr></table>
</div>
<div id='modalHazirMsgMasaNick' class='Gizli OrtaFont'>
	<table><tr><td><div class='SDlgKirmizi'>
		<div id='Mtr25'>
			<div id='DlgButonKapat' class='btn btn-primary butonText FontK'>X</div>
			<div id='modalbaslik'>&nbsp;</div>
		</div>
		<div style='clear: both;'></div>
		<div id="description">
			<div id='DlgIcerikStr' class='FontK'>&nbsp;</div>
			<div id='DlgIcerikStr2'>
				<select class="FGenY OrtaFont" id="SlctHgMsg" size="15" style="height: auto !important; border: 1px solid;"></select>
			</div>
		</div>
		<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonTamam' class='butonSari butonText defButon'>Tamam</div>
			<div id='DlgButonIptal' class='btn btn-primary butonText defButon'>Vazge�</div>
		</div>
	</div></td></tr></table>
</div>

<div id='modalHazirMsgMasa' class='Gizli OrtaFont'>
	<table><tr><td><div class='SDlgKirmizi'>
		<div id='Mtr25'>
			<div id='DlgButonKapat' class='btn btn-primary butonText FontK'>X</div>
			<div id='modalbaslik'>&nbsp;</div>
		</div>
		<div style='clear: both;'></div>
		<div id="description">
			<div id='DlgIcerikStr' class='FontK'>&nbsp;</div>
			<div id='DlgIcerikStr2'>
				<select class="FGenY OrtaFont" id="SlctHgMsg" size="15" style="height: auto !important; border: 1px solid;"></select>
			</div>
		</div>
	<div style='clear: both;'></div>
		<div id='DlgButonlarDiv'>
			<div id='DlgButonTamam' class='butonSari butonText defButon'>Tamam</div>
			<div id='DlgButonIptal' class='btn btn-primary butonText defButon'>Vazge�</div>
		</div>
	</div></td></tr></table>
</div>
<div id="AnaUstDurumDlgAlt" class="dropdown-menu OrtaFont AnaUstOrtakDlgAlt Gizli" style="left: 0px;top:10px;">
				    <div id="AnaUstHGMExt" class="AnaUstHGMExt GizliPC">
					<div class="AnaUstHGMExtIcerik OrtaFont" >
						<div id="AnaNickMDiv" style="color:white !important">&nbsp;</div>
						<div style="clear: both;"></div>
						<div id="AnaPingMDiv" class="" style="color:white !important">&nbsp;</div>
					</div>
					<div style="clear: both;"></div>
					<hr>
				</div>
			    <div style="clear: both;"></div>
				
				<div class='AnaUstYaziDv' style="background-color:white;">
    <button class="dropdown-item" id="AnaUstDurumGosterBtn"><i class="bi bi-question-circle"></i> Durumum</button>
	<button class="dropdown-item" id="AnaUstCevrimiciBtn"><i class="bi bi-check-circle-fill" style="color:#88d64f;"></i> �evrimi�i</button>
    <button class="dropdown-item" id="AnaUstMesgulBtn"><i class="bi bi-dash-circle-fill" style="color:#ff3200;"></i> Me�gul</button>
    <button class="dropdown-item" id="AnaUstUzaktaBtn"><i class="bi bi-clock-fill" style="color:#f8cf00;"></i> Uzakta</button>
	
  </div>
			</div>

<div class="dropdown-menu AnaUstOrtakDlgAlt OrtaFont Gizli" id="dropdownnotifyButton" style="background-color:white;">
	<div class='AnaUstYaziDv'>
    <button class="dropdown-item" id="oyunayarlari"><i class="bi bi-controller"></i> Oyun Ayarlar�</button>
	<button class="dropdown-item" id="renkayarlari"><i class="bi bi-palette"></i> Renk Ayarlar�</button>
	<button class="dropdown-item" id="masagorselleri"><i class="bi bi-image"></i> Masa G�rselleri</button>
    <button class="dropdown-item" id="profilayarlari"><i class="bi bi-person-check"></i> Profil Ayarlar�</button>
    <button class="dropdown-item" id="avatarayarlari"><i class="bi bi-person-bounding-box"></i> Avatar ��lemleri</button>
	<button class="dropdown-item" id="sifreayarlari"><i class="bi bi-lock"></i> �ifre ��lemleri</button>
	<button class="dropdown-item" id="planlietkinlik"><i class="bi bi-calendar-event"></i> Planl� Etkinlikler</button>
<button class="dropdown-item" id="etkinlikkurallari"><i class="bi bi-journal-text"></i> Etkinlik Kurallar�</button>
	<div id="exmodul"></div>
	<button class="dropdown-item" id="oyunhakkinda"><i class="bi bi-patch-question"></i> Oyun Hakk�nda</button>
	<button class="dropdown-item" id="cikis"><i class="bi bi-box-arrow-left"></i> ��k�� Yap</button>
  </div>
  </div>
<script>
TopOn = <?php echo json_encode($Sonuclar["top"],true);?>;
</script>
</body>
</html>