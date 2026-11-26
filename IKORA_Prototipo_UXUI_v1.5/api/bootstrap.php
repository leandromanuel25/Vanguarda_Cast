<?php
declare(strict_types=1);
$configFile=__DIR__.'/../config/config.php';
if(!is_file($configFile)){http_response_code(503);header('Content-Type: application/json; charset=utf-8');echo json_encode(['ok'=>false,'error'=>'Configuração em falta. Copie config/config.example.php para config/config.php.']);exit;}
$config=require $configFile;
session_name($config['app']['session_name']??'IKORA_SESSID');
session_set_cookie_params(['httponly'=>true,'samesite'=>'Lax','secure'=>!empty($_SERVER['HTTPS'])]);
if(session_status()!==PHP_SESSION_ACTIVE)session_start();
header('Content-Type: application/json; charset=utf-8');header('X-Content-Type-Options: nosniff');header('Cache-Control: no-store');
function db():PDO{global $config;static $pdo=null;if($pdo instanceof PDO)return $pdo;$d=$config['db'];$pdo=new PDO("mysql:host={$d['host']};dbname={$d['name']};charset={$d['charset']}",$d['user'],$d['pass'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::ATTR_EMULATE_PREPARES=>false]);return $pdo;}
function respond(array $data,int $status=200):never{http_response_code($status);echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);exit;}
function json_input():array{$d=json_decode(file_get_contents('php://input'),true);return is_array($d)?$d:[];}
function require_admin():array{if(empty($_SESSION['admin_id']))respond(['ok'=>false,'error'=>'Sessão administrativa necessária.'],401);return ['id'=>(int)$_SESSION['admin_id'],'name'=>$_SESSION['admin_name'],'email'=>$_SESSION['admin_email']];}
function require_post():void{if($_SERVER['REQUEST_METHOD']!=='POST')respond(['ok'=>false,'error'=>'Método não permitido.'],405);}
