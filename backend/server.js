// Simple Express backend (student style)
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const app = express();
app.use(bodyParser.json());
app.use(express.static('../frontend')); // sirve el frontend estático cuando se despliega junto al backend

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized:false } : false });

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.example.com',
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  }
});

app.post('/api/register', async (req,res)=>{
  const {name,email,password} = req.body;
  if(!email||!password) return res.status(400).json({error:'Faltan campos'});
  try{
    const hashed = await bcrypt.hash(password,10);
    const code = crypto.randomBytes(3).toString('hex');
    await pool.query('INSERT INTO users(name,email,password,verified,verification_code) VALUES($1,$2,$3,false,$4)', [name||'', email, hashed, code]);
    // send email (best effort)
    try{
      await transporter.sendMail({from: process.env.SMTP_FROM || 'no-reply@atiende.local', to: email, subject:'Código de verificación', text:`Tu código es: ${code}`});
    }catch(e){
      console.warn('No se pudo enviar correo (configura SMTP).', e.message);
    }
    res.json({ok:true, message:'Registrado. Revisa tu correo (si SMTP configurado).'});
  }catch(err){
    console.error(err);
    if(err.code==='23505') return res.status(409).json({error:'Email ya registrado'});
    res.status(500).json({error:'Error servidor'});
  }
});

app.post('/api/verify', async (req,res)=>{
  const {email,code} = req.body;
  if(!email||!code) return res.status(400).json({error:'Faltan campos'});
  try{
    const q = await pool.query('SELECT verification_code FROM users WHERE email=$1', [email]);
    if(q.rowCount===0) return res.status(400).json({error:'Usuario no encontrado'});
    if(q.rows[0].verification_code !== code) return res.status(400).json({error:'Código inválido'});
    await pool.query('UPDATE users SET verified=true, verification_code=NULL WHERE email=$1', [email]);
    res.json({ok:true, message:'Cuenta verificada'});
  }catch(e){ console.error(e); res.status(500).json({error:'Error servidor'}); }
});

app.post('/api/login', async (req,res)=>{
  const {email,password} = req.body;
  if(!email||!password) return res.status(400).json({error:'Faltan campos'});
  try{
    const q = await pool.query('SELECT id,password,verified FROM users WHERE email=$1', [email]);
    if(q.rowCount===0) return res.status(401).json({error:'Credenciales inválidas'});
    const row = q.rows[0];
    const ok = await bcrypt.compare(password, row.password);
    if(!ok) return res.status(401).json({error:'Credenciales inválidas'});
    if(!row.verified) return res.status(403).json({error:'Cuenta no verificada'});
    res.json({ok:true, message:'Login correcto'});
  }catch(e){ console.error(e); res.status(500).json({error:'Error servidor'}); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Server running on', PORT));
