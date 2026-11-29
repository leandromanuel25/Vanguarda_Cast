<?php
require __DIR__.'/bootstrap.php';
if($_SERVER['REQUEST_METHOD']==='GET'){
 require_admin();$rows=db()->query('SELECT * FROM submissions ORDER BY created_at DESC')->fetchAll();
 foreach($rows as &$r){$r['amenities']=json_decode($r['amenities_json']??'[]',true)?:[];unset($r['amenities_json']);$q=db()->prepare('SELECT id,original_name,mime_type,file_size FROM submission_photos WHERE submission_id=?');$q->execute([$r['id']]);$r['photos']=$q->fetchAll();}
 respond(['ok'=>true,'submissions'=>$rows]);
}
require_post();global $config;
$required=['owner','email','phone','partner','property','type','province','municipality','neighborhood','address','capacity','price','confirmation','description'];
foreach($required as $k)if(!isset($_POST[$k])||trim((string)$_POST[$k])==='')respond(['ok'=>false,'error'=>"Campo obrigatório em falta: $k."],422);
if(!filter_var($_POST['email'],FILTER_VALIDATE_EMAIL))respond(['ok'=>false,'error'=>'Email inválido.'],422);
$capacity=filter_var($_POST['capacity'],FILTER_VALIDATE_INT,['options'=>['min_range'=>1,'max_range'=>100]]);$price=filter_var($_POST['price'],FILTER_VALIDATE_INT,['options'=>['min_range'=>1]]);
if(!$capacity||!$price)respond(['ok'=>false,'error'=>'Capacidade ou preço inválido.'],422);
$f=$_FILES['photos']??null;if(!$f||!isset($f['name'])||count(array_filter((array)$f['name']))<1)respond(['ok'=>false,'error'=>'Adicione pelo menos uma fotografia.'],422);
if(count(array_filter((array)$f['name']))>(int)$config['app']['max_photos'])respond(['ok'=>false,'error'=>'O máximo permitido são 8 fotografias.'],422);
$dir=$config['app']['upload_dir'];if(!is_dir($dir)&&!mkdir($dir,0750,true))respond(['ok'=>false,'error'=>'Não foi possível preparar a pasta de fotografias.'],500);
$pdo=db();$pdo->beginTransaction();$moved=[];
try{$code='IK-'.strtoupper(bin2hex(random_bytes(5)));$amenities=$_POST['amenities']??[];if(!is_array($amenities))$amenities=[];
$s=$pdo->prepare('INSERT INTO submissions(public_code,owner_name,owner_email,owner_phone,partner_type,property_name,property_type,province,municipality,neighborhood,address_reference,capacity,bedrooms,bathrooms,nightly_price,confirmation_mode,availability,amenities_json,description) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)');
$s->execute([$code,trim($_POST['owner']),trim($_POST['email']),trim($_POST['phone']),trim($_POST['partner']),trim($_POST['property']),trim($_POST['type']),trim($_POST['province']),trim($_POST['municipality']),trim($_POST['neighborhood']),trim($_POST['address']),$capacity,$_POST['bedrooms']??null,$_POST['bathrooms']??null,$price,trim($_POST['confirmation']),trim($_POST['availability']??'A confirmar'),json_encode(array_values($amenities),JSON_UNESCAPED_UNICODE),trim($_POST['description'])]);$id=(int)$pdo->lastInsertId();
$fi=new finfo(FILEINFO_MIME_TYPE);$allowed=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'];
for($i=0;$i<count($f['name']);$i++){if(($f['error'][$i]??UPLOAD_ERR_NO_FILE)!==UPLOAD_ERR_OK)throw new RuntimeException('Falha no envio de uma fotografia.');if($f['size'][$i]>$config['app']['max_upload_bytes'])throw new RuntimeException('Cada fotografia deve ter no máximo 5 MB.');$mime=$fi->file($f['tmp_name'][$i]);if(!isset($allowed[$mime])||!getimagesize($f['tmp_name'][$i]))throw new RuntimeException('Formato de fotografia não permitido.');$stored=bin2hex(random_bytes(16)).'.'.$allowed[$mime];if(!move_uploaded_file($f['tmp_name'][$i],$dir.'/'.$stored))throw new RuntimeException('Não foi possível guardar uma fotografia.');$moved[]=$dir.'/'.$stored;$p=$pdo->prepare('INSERT INTO submission_photos(submission_id,stored_name,original_name,mime_type,file_size) VALUES(?,?,?,?,?)');$p->execute([$id,$stored,basename($f['name'][$i]),$mime,(int)$f['size'][$i]]);}
$pdo->commit();respond(['ok'=>true,'message'=>'Candidatura enviada para análise da ÍKORA.','code'=>$code,'status'=>'Em análise'],201);
}catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();foreach($moved as $file)if(is_file($file))unlink($file);respond(['ok'=>false,'error'=>$e instanceof RuntimeException?$e->getMessage():'Não foi possível guardar a candidatura.'],500);}
