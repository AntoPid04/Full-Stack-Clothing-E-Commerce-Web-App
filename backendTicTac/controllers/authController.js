const bcrypt = require("bcrypt"); 
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

const SECRET = process.env.JWT_SECRET;   

exports.register = async (req, res) => {
  try {
    const { nome, cognome, email, password } = req.body;

    if (!nome || !cognome || !email || !password) {
      return res.status(400).json({ message: "tutti i campi sono obbligatori" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Email non valida" });
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,30}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ 
        message: "La password deve contenere tra i 6 e 30 caratteri, includere almeno una lettera maiuscola, una lettera minuscola, un numero e un carattere speciale (simbolo)."});
    }

    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ message: "Email già registrata" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create(nome, cognome, email, hashedPassword);

    res.status(201).json(user);  
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

     if (!email || !password) {
      return res.status(400).json({ message: "Email e password obbligatorie" });
    }

    const user = await User.findByEmail(email);
    
    if (!user) {
      return res.status(400).json({ message: "Credenziali non valide" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      return res.status(400).json({ message: "Credenziali non valide" });
    }

    const token = jwt.sign({ id: user.id, email: user.email , role: user.role}, SECRET, {
      expiresIn: "1h"
    });

    res.json({
      token,
      user: {
        id: user.id,
        nome: user.nome,
        cognome: user.cognome,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "Utente non trovato" });
    }

    const { password, ...safeUser } = user;

    res.json(safeUser);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { nome, cognome, email, password, nuovaPassword } = req.body;
    const userId = req.user.id;
 
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "Utente non trovato" });
 
    const fields = {};
 
    if (nome) fields.nome = nome;
    if (cognome) fields.cognome = cognome;
 
    if (email && email !== user.email) {
      const existing = await User.findByEmail(email);
      if (existing) return res.status(400).json({ message: "Email già in uso" });
      fields.email = email;
    }
 
    if (nuovaPassword) {
      if (!password) return res.status(400).json({ message: "Inserisci la password attuale" });
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ message: "Password attuale non corretta" });
      const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,30}$/;
      if (!passwordRegex.test(password)) return res.status(400).json({ message: "La nuova password non rispetta i criteri" });
      fields.password = await bcrypt.hash(nuovaPassword, 10);
    }
 
    const result = await User.update(userId, fields);
    if (result.changes === 0) return res.status(400).json({ message: "Nessuna modifica applicata" });
 
    res.json({ message: "Profilo aggiornato con successo" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};