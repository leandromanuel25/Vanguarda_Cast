<?php
require __DIR__.'/bootstrap.php';$action=$_GET['action']??'';
if($action==='status'&&$_SERVER['REQUEST_METHOD']==='GET')respond(['ok'=>true,'authenticated'=>!empty($_SESSION['admin_id']),'admin'=>empty($_SESSION['admin_id'])?null:['name'=>$_SESSION['admin_name'],'email'=>$_SESSION['admin_email']]]);
require_post();$data=json_input();
if($action==='login'){$email=filter_var(trim((string)($data['email']??'')),FILTER_VALIDATE_EMAIL);$pass=(string)($data['password']??'');if(!$email||$pass==='')respond(['ok'=>false,'error'=>'Introduza email e palavra-passe.'],422);$q=db()->prepare('SELECT id,name,email,password_hash FROM admins WHERE email=? LIMIT 1');$q->execute([$email]);$a=$q->fetch();if(!$a||!password_verify($pass,$a['password_hash'])){usleep(350000);respond(['ok'=>false,'error'=>'Credenciais inválidas.'],401);}session_regenerate_id(true);$_SESSION['admin_id']=(int)$a['id'];$_SESSION['admin_name']=$a['name'];$_SESSION['admin_email']=$a['email'];respond(['ok'=>true,'admin'=>['name'=>$a['name'],'email'=>$a['email']]]);}
if($action==='logout'){$_SESSION=[];session_regenerate_id(true);session_destroy();respond(['ok'=>true]);}
respond(['ok'=>false,'error'=>'Acção inválida.'],400);
