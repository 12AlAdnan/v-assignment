 // ---------- NaN and text checks ----------
  function isTextOnly(v) { return /^[A-Za-z][A-Za-z\s'-]*$/.test(v); }
  function isInvalidNumber(v) {
    if (String(v).trim() === '') return true;
    return Number.isNaN(Number(v));
  }

  // ---------- Field validators ----------
  function validateName(v) {
    v = v.trim();
    if (!v) return { valid:false, message:'Enter your full name.' };
    if (!isTextOnly(v)) return { valid:false, message:'Use letters only. Numbers and symbols are not allowed.' };
    if (v.length < 2 || v.length > 50) return { valid:false, message:'Name must be 2 to 50 characters.' };
    return { valid:true, message:'Looks good.' };
  }

  function validateStudentId(v) {
    v = v.trim();
    if (!v) return { valid:false, message:'Enter your student ID.' };
    if (isInvalidNumber(v)) return { valid:false, message:'Student ID must be a number (NaN detected).' };
    if (!/^\d{8}$/.test(v)) return { valid:false, message:'Student ID must be exactly 8 digits.' };
    return { valid:true, message:'Looks good.' };
  }

  function validateEmail(v) {
    v = v.trim();
    if (!v) return { valid:false, message:'Enter your email address.' };
    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(v))
      return { valid:false, message:'Enter an email like name@university.edu.' };
    return { valid:true, message:'Looks good.' };
  }

  function validatePhone(v) {
    v = v.trim();
    if (!v) return { valid:false, message:'Enter your phone number.' };
    const digits = v.replace(/^\+880/, '0');
    if (isInvalidNumber(digits)) return { valid:false, message:'Phone must contain digits only (NaN detected).' };
    if (!/^01[3-9]\d{8}$/.test(digits)) return { valid:false, message:'Use 11 digits starting with 01.' };
    return { valid:true, message:'Looks good.' };
  }

  function passwordChecks(v) {
    return {
      len: v.length >= 8,
      up:  /[A-Z]/.test(v),
      low: /[a-z]/.test(v),
      sp:  /[@#$%^&*!?_\-+=]/.test(v)
    };
  }

  function validatePassword(v) {
    if (!v) return { valid:false, message:'Create a password.' };
    const c = passwordChecks(v), missing = [];
    if (!c.len) missing.push('8+ characters');
    if (!c.up)  missing.push('an uppercase letter');
    if (!c.low) missing.push('a lowercase letter');
    if (!c.sp)  missing.push('a special character');
    if (missing.length) return { valid:false, message:'Password needs ' + missing.join(', ') + '.' };
    return { valid:true, message:'Strong enough.' };
  }

  function validateConfirm(v, pw) {
    if (!v) return { valid:false, message:'Re-enter your password.' };
    if (v !== pw) return { valid:false, message:'Passwords do not match.' };
    return { valid:true, message:'Passwords match.' };
  }

  // ---------- UI wiring ----------
  const $ = id => document.getElementById(id);
  const fields = [
    { id:'name',  run:() => validateName($('name').value) },
    { id:'sid',   run:() => validateStudentId($('sid').value) },
    { id:'phone', run:() => validatePhone($('phone').value) },
    { id:'email', run:() => validateEmail($('email').value) },
    { id:'pw',    run:() => validatePassword($('pw').value) },
    { id:'cpw',   run:() => validateConfirm($('cpw').value, $('pw').value) }
  ];
  const touched = {};

  function show(f) {
    const r = f.run(), el = $(f.id), m = $(f.id + '-msg');
    el.classList.toggle('ok', r.valid);
    el.classList.toggle('bad', !r.valid);
    m.textContent = (r.valid ? '✓ ' : '✗ ') + r.message;
    m.className = 'msg ' + (r.valid ? 'ok' : 'bad');
    return r.valid;
  }

  function updateRules() {
    const c = passwordChecks($('pw').value);
    document.querySelectorAll('#pwRules .rule').forEach(li => li.classList.toggle('pass', c[li.dataset.r]));
    const score = Object.values(c).filter(Boolean).length;
    const bar = $('strength');
    bar.style.width = (score * 25) + '%';
    bar.style.background = ['#e2e8f0', '#ef4444', '#f59e0b', '#84cc16', '#10b981'][score];
  }

  fields.forEach(f => {
    const el = $(f.id);
    el.addEventListener('blur', () => { touched[f.id] = true; show(f); });
    el.addEventListener('input', () => {
      if (f.id === 'pw') { updateRules(); if (touched.cpw) show(fields[5]); }
      if (touched[f.id]) show(f);
    });
  });

  document.querySelectorAll('.toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = $(btn.dataset.target), hidden = input.type === 'password';
      input.type = hidden ? 'text' : 'password';
      btn.textContent = hidden ? 'Hide' : 'Show';
    });
  });

  $('regForm').addEventListener('submit', e => {
    e.preventDefault();
    let firstBad = null;
    fields.forEach(f => { touched[f.id] = true; if (!show(f) && !firstBad) firstBad = f.id; });
    const out = $('result');
    if (firstBad) {
      $(firstBad).focus();
      out.textContent = '✗ Fix the highlighted fields, then register again.';
      out.className = 'msg bad text-sm font-medium';
    } else {
      // Username = first name (lowercase) + last 4 digits of student ID
      const first = $('name').value.trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, '');
      const userName = first + $('sid').value.trim().slice(-4);
      $('username').textContent = userName;
      $('successMail').textContent = 'A confirmation has been sent to ' + $('email').value.trim() + '.';
      $('regForm').classList.add('hidden');
      $('success').classList.remove('hidden');
      $('success').classList.add('flex');
    }
  });

  $('again').addEventListener('click', () => {
    $('regForm').reset();
    $('success').classList.add('hidden');
    $('success').classList.remove('flex');
    $('regForm').classList.remove('hidden');
    $('name').focus();
  });

  $('regForm').addEventListener('reset', () => {
    setTimeout(() => {
      fields.forEach(f => {
        $(f.id).classList.remove('ok', 'bad');
        $(f.id + '-msg').textContent = '';
        touched[f.id] = false;
      });
      updateRules();
      $('result').textContent = '';
    });
  });