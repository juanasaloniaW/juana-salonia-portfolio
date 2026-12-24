(function(){
  var cfg = window.SITE_CONFIG;
  var checking = document.getElementById("checking"), form = document.getElementById("resetForm"),
      invalid = document.getElementById("invalid"), msg = document.getElementById("msg");
  if (!cfg || cfg.SUPABASE_URL.indexOf("YOUR_") === 0){ checking.textContent = "Falta configurar Supabase en config.js."; return; }
  var sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);

  var shown = false;
  function showForm(){ if (shown) return; shown = true; checking.hidden = true; invalid.hidden = true; form.hidden = false; document.getElementById("pw1").focus(); }
  function showInvalid(){ if (shown) return; checking.hidden = true; invalid.hidden = false; }

  /* A recovery link (or an already logged-in Juana coming from the panel) gives us a session. */
  sb.auth.onAuthStateChange(function(ev, session){
    if (ev === "PASSWORD_RECOVERY" || (session && ev === "SIGNED_IN")) showForm();
  });
  setTimeout(function(){
    sb.auth.getSession().then(function(r){ if (r.data.session) showForm(); else showInvalid(); });
  }, 1200);

  form.addEventListener("submit", function(e){
    e.preventDefault();
    var a = document.getElementById("pw1").value, b = document.getElementById("pw2").value;
    msg.className = "msg err";
    if (a.length < 12){ msg.textContent = "La contraseña tiene que tener al menos 12 caracteres."; return; }
    if (a !== b){ msg.textContent = "Las dos contraseñas no coinciden."; return; }
    var btn = document.getElementById("saveBtn"); btn.disabled = true;
    sb.auth.updateUser({ password: a }).then(function(r){
      btn.disabled = false;
      if (r.error){
        msg.textContent = /same|different/i.test(r.error.message) ? "Elegí una contraseña distinta de la actual." : "No se pudo guardar: " + r.error.message;
        return;
      }
      /* a new password also closes any other open session */
      sb.auth.signOut({ scope: "others" });
      msg.className = "msg ok";
      msg.textContent = "Contraseña actualizada ✓ Te llevamos al panel…";
      try { localStorage.setItem("admin-last-active", String(Date.now())); } catch (e) {}
      setTimeout(function(){ location.replace("admin.html"); }, 1500);
    });
  });
})();
