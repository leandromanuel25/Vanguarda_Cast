<?php
require __DIR__.'/bootstrap.php';if($_SERVER['REQUEST_METHOD']!=='GET')respond(['ok'=>false,'error'=>'Método não permitido.'],405);
$rows=db()->query("SELECT id,public_code,property_name,property_type,province,municipality,neighborhood,capacity,nightly_price,description FROM submissions WHERE status='Aprovado' ORDER BY reviewed_at DESC")->fetchAll();
foreach($rows as &$r){$q=db()->prepare('SELECT stored_name FROM submission_photos WHERE submission_id=? ORDER BY id LIMIT 1');$q->execute([$r['id']]);$p=$q->fetch();$r['cover_photo']=$p?'uploads/'.$p['stored_name']:null;}
respond(['ok'=>true,'listings'=>$rows]);
