(function(){
  var cfg = window.SITE_CONFIG;
  var msg = document.getElementById("msg");
  if (!cfg || cfg.SUPABASE_URL.indexOf("YOUR_") === 0){
    msg.className = "msg err";
    msg.textContent = "Falta configurar Supabase en config.js.";
    return;
  }
  var sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  sb.auth.getSession().then(function(r){ if (r.data.session) location.replace("admin.html"); });

  document.getElementById("loginForm").addEventListener("submit", function(e){
    e.preventDefault();
    var btn = document.getElementById("loginBtn");
    btn.disabled = true; msg.className = "msg"; msg.textContent = "";
    sb.auth.signInWithPassword({
      email: document.getElementById("email").value.trim(),
      password: document.getElementById("password").value
    }).then(function(r){
      if (r.error){
        btn.disabled = false;
        msg.className = "msg err";
        msg.textContent = r.error.status === 429 ? "Demasiados intentos. Esperá unos minutos y probá de nuevo." : "Email o contraseña incorrectos.";
        return;
      }
      try { localStorage.setItem("admin-last-active", String(Date.now())); } catch (e) {}
      location.replace("admin.html");
    });
  });

  /* password recovery: sends a link to reset.html */
  document.getElementById("forgotBtn").addEventListener("click", function(){
    var email = document.getElementById("email").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      msg.className = "msg err";
      msg.textContent = "Escribí tu email arriba y volvé a tocar \"¿Olvidaste tu contraseña?\".";
      document.getElementById("email").focus();
      return;
    }
    var btn = this; btn.disabled = true;
    sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname.replace(/[^/]*$/, "") + "reset.html" }).then(function(r){
      btn.disabled = false;
      if (r.error && r.error.status === 429){
        msg.className = "msg err";
        msg.textContent = "Ya pediste un enlace hace poco. Esperá unos minutos y probá de nuevo.";
        return;
      }
      /* same message whether or not the email exists, so nobody can probe which emails have access */
      msg.className = "msg ok";
      msg.textContent = "Si ese email tiene acceso, te enviamos un enlace para cambiar la contraseña. Revisá también spam.";
    });
  });
})();
