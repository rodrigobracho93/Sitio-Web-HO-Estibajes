const ALLOWED_ORIGINS = new Set([
  "https://hoestibajes.com",
  "https://www.hoestibajes.com",
  "https://sitio-web-ho-estibajes.pages.dev",
  "http://localhost:4173",
  "http://localhost:4174",
]);

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      case "'": return "&#39;";
      default: return char;
    }
  });
}

function clean(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function businessEmail({ name, email, phone, subject, message, ip, userAgent, submittedAt }) {
  const safe = {
    name: escapeHtml(name),
    email: escapeHtml(email),
    phone: escapeHtml(phone),
    phoneHref: escapeHtml(String(phone).replace(/[^0-9+]/g, "")),
    subject: escapeHtml(subject),
    message: escapeHtml(message),
    ip: escapeHtml(ip || "No disponible"),
    userAgent: escapeHtml(userAgent || "No disponible"),
    submittedAt: escapeHtml(submittedAt),
  };

  return `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#F5F3EE;padding:24px;color:#2C2A27">
    <div style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:10px;overflow:hidden;border:1px solid #ECEAE5">
      <div style="background:#0B1F3A;padding:26px 28px;text-align:center">
        <img src="https://hoestibajes.com/img/logo-ho.png" width="64" height="64" alt="HO Estibajes" style="display:block;margin:0 auto 10px;border-radius:50%">
        <div style="color:#FFFFFF;font-size:20px;font-weight:bold">Nuevo contacto desde el sitio web</div>
        <div style="color:#E8A020;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;margin-top:6px">hoestibajes.com</div>
      </div>
      <div style="padding:26px 28px;font-size:15px;line-height:1.6">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">
          <tr><td style="padding:7px 0;color:#7A7770;width:110px">Nombre</td><td style="padding:7px 0;font-weight:bold">${safe.name}</td></tr>
          <tr><td style="padding:7px 0;color:#7A7770">Email</td><td style="padding:7px 0"><a href="mailto:${safe.email}" style="color:#2E6DA4">${safe.email}</a></td></tr>
          <tr><td style="padding:7px 0;color:#7A7770">Teléfono</td><td style="padding:7px 0"><a href="tel:${safe.phoneHref}" style="color:#2E6DA4">${safe.phone}</a></td></tr>
          <tr><td style="padding:7px 0;color:#7A7770">Asunto</td><td style="padding:7px 0;font-weight:bold">${safe.subject}</td></tr>
        </table>
        <div style="margin-top:20px;color:#7A7770;font-size:13px;text-transform:uppercase;letter-spacing:1px">Mensaje</div>
        <div style="margin-top:8px;background:#F5F3EE;border-left:4px solid #E8A020;padding:14px 16px;white-space:pre-wrap;font-size:15px">${safe.message}</div>
        <div style="margin-top:24px">
          <a href="mailto:${safe.email}?subject=Re:%20${encodeURIComponent(subject)}" style="display:inline-block;background:#E8A020;color:#0B1F3A;text-decoration:none;font-weight:bold;padding:11px 18px;border-radius:6px">Responder a ${safe.name}</a>
        </div>
      </div>
      <div style="background:#F5F3EE;border-top:1px solid #ECEAE5;padding:14px 28px;color:#7A7770;font-size:11px;line-height:1.6">
        Recibido: ${safe.submittedAt}<br>
        IP: ${safe.ip}<br>
        Navegador: ${safe.userAgent}
      </div>
      <div style="background:#0B1F3A;color:#FFFFFF;padding:14px 28px;text-align:center;font-size:11px">
        HO Estibajes y Marítimos S.R.L. · San Antonio, Paraguay · +595 985 730222
      </div>
    </div>
  </div>`;
}

function businessText({ name, email, phone, subject, message, ip, userAgent, submittedAt }) {
  return [
    "Nuevo contacto desde el sitio web",
    "",
    `Nombre: ${name}`,
    `Email: ${email}`,
    `Teléfono: ${phone}`,
    `Asunto: ${subject}`,
    "",
    "Mensaje:",
    message,
    "",
    `Recibido: ${submittedAt}`,
    `IP: ${ip || "No disponible"}`,
    `Navegador: ${userAgent || "No disponible"}`,
    "",
    "HO Estibajes y Marítimos S.R.L. · hoestibajes.com",
  ].join("\n");
}

function autoReplyHtml({ name, subject, message }) {
  const safe = {
    name: escapeHtml(name),
    subject: escapeHtml(subject),
    message: escapeHtml(message),
  };
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#F5F3EE;padding:24px;color:#2C2A27">
    <div style="max-width:620px;margin:0 auto;background:#FFFFFF;border-radius:10px;overflow:hidden;border:1px solid #ECEAE5">
      <div style="background:#0B1F3A;padding:26px 28px;text-align:center">
        <img src="https://hoestibajes.com/img/logo-ho.png" width="64" height="64" alt="HO Estibajes" style="display:block;margin:0 auto 10px;border-radius:50%">
        <div style="color:#FFFFFF;font-size:20px;font-weight:bold">Gracias por contactarnos</div>
      </div>
      <div style="padding:26px 28px;font-size:15px;line-height:1.65">
        <p style="margin:0 0 14px">Hola ${safe.name},</p>
        <p style="margin:0 0 14px">Recibimos tu consulta sobre <strong>${safe.subject}</strong>. Nuestro equipo la está revisando y te responderá a la brevedad.</p>
        <div style="margin:18px 0;background:#F5F3EE;border-left:4px solid #E8A020;padding:14px 16px;white-space:pre-wrap;font-size:14px">${safe.message}</div>
        <p style="margin:0 0 8px">Si necesitás una respuesta más rápida, escribinos por WhatsApp:</p>
        <p style="margin:0 0 18px"><a href="https://wa.me/595985730222" style="color:#2E6DA4;font-weight:bold">+595 985 730222</a></p>
        <p style="margin:0;color:#7A7770;font-size:13px">HO Estibajes y Marítimos S.R.L.<br>Av. San Jorge casi Caranday, San Antonio, Paraguay<br><a href="https://hoestibajes.com" style="color:#2E6DA4">hoestibajes.com</a></p>
      </div>
    </div>
  </div>`;
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const origin = request.headers.get("Origin") || "";
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return json({ ok: false, error: "origin" }, 403);
  }

  const contentType = request.headers.get("Content-Type") || "";
  if (!contentType.includes("application/json")) {
    return json({ ok: false, error: "content-type" }, 415);
  }

  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength > 20000) {
    return json({ ok: false, error: "too-large" }, 413);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid-json" }, 400);
  }

  const name = clean(body.name, 100);
  const email = clean(body.email, 200).toLowerCase();
  const phone = clean(body.phone, 40);
  const subject = clean(body.subject, 150);
  const message = clean(body.message, 5000);
  const honeypot = clean(body.company, 100);
  const privacy = body.privacy === true;
  const turnstileToken = clean(body.turnstileToken, 4000);
  const formStartedAt = Number(body.formStartedAt || 0);

  if (honeypot) {
    return json({ ok: true });
  }

  if (name.length < 2) return json({ ok: false, error: "name" }, 400);
  if (!isValidEmail(email)) return json({ ok: false, error: "email" }, 400);
  if (phone.length < 5) return json({ ok: false, error: "phone" }, 400);
  if (subject.length < 3) return json({ ok: false, error: "subject" }, 400);
  if (message.length < 10) return json({ ok: false, error: "message" }, 400);
  if (!privacy) return json({ ok: false, error: "privacy" }, 400);
  if (formStartedAt && Date.now() - formStartedAt < 2000) {
    return json({ ok: false, error: "too-fast" }, 400);
  }
  if (!turnstileToken) return json({ ok: false, error: "captcha" }, 400);

  const turnstileSecret = env.TURNSTILE_SECRET_KEY;
  if (!turnstileSecret) {
    console.error("Missing TURNSTILE_SECRET_KEY");
    return json({ ok: false, error: "config" }, 503);
  }

  const ip = request.headers.get("CF-Connecting-IP") || "";
  const turnstileBody = new URLSearchParams();
  turnstileBody.set("secret", turnstileSecret);
  turnstileBody.set("response", turnstileToken);
  if (ip) turnstileBody.set("remoteip", ip);

  let turnstile;
  try {
    const turnstileRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: turnstileBody,
    });
    turnstile = await turnstileRes.json();
  } catch (error) {
    console.error("Turnstile request failed", error);
    return json({ ok: false, error: "captcha" }, 502);
  }

  if (!turnstile.success) {
    return json({ ok: false, error: "captcha" }, 400);
  }

  const to = String(env.CONTACT_TO || "ho.estibajes@gmail.com")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const submittedAt = new Date().toLocaleString("es-PY", { timeZone: "America/Asuncion" });
  const userAgent = request.headers.get("User-Agent") || "";
  const payload = { name, email, phone, subject, message, ip, userAgent, submittedAt };

  const resendKey = env.RESEND_API_KEY;
  if (resendKey) {
    const resendUrl = env.RESEND_API_URL || "https://api.resend.com/emails";
    const from = env.CONTACT_FROM || "HO Estibajes <onboarding@resend.dev>";

    let resendRes;
    try {
      resendRes = await fetch(resendUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to,
          reply_to: email,
          subject: `Nuevo contacto web: ${subject}`,
          html: businessEmail(payload),
          text: businessText(payload),
        }),
      });
    } catch (error) {
      console.error("Resend request failed", error);
      return json({ ok: false, error: "send" }, 502);
    }

    if (!resendRes.ok) {
      const detail = await resendRes.text().catch(() => "");
      console.error("Resend error", resendRes.status, detail.slice(0, 500));
      return json({ ok: false, error: "send" }, 502);
    }

    if (env.SEND_AUTOREPLY === "true") {
      try {
        const autoRes = await fetch(resendUrl, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from,
            to: [email],
            reply_to: env.CONTACT_REPLY_TO || "ho.estibajes@gmail.com",
            subject: "Recibimos tu consulta - HO Estibajes y Marítimos",
            html: autoReplyHtml({ name, subject, message }),
          }),
        });
        if (!autoRes.ok) {
          const detail = await autoRes.text().catch(() => "");
          console.error("Resend autoresponse error", autoRes.status, detail.slice(0, 300));
        }
      } catch (error) {
        console.error("Resend autoresponse request failed", error);
      }
    }

    return json({ ok: true });
  }

  if (env.WEB3FORMS_ACCESS_KEY) {
    let web3Res;
    try {
      web3Res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: env.WEB3FORMS_ACCESS_KEY,
          subject: `Nuevo contacto web: ${subject}`,
          from_name: "HO Estibajes - Sitio Web",
          replyto: email,
          Nombre: name,
          Email: email,
          Telefono: phone,
          Asunto: subject,
          Mensaje: message,
          Recibido: submittedAt,
          IP: ip || "No disponible",
          Navegador: userAgent || "No disponible",
        }),
      });
    } catch (error) {
      console.error("Web3Forms request failed", error);
      return json({ ok: false, error: "send" }, 502);
    }

    const web3Data = await web3Res.json().catch(() => ({}));
    if (!web3Res.ok || web3Data.success !== true) {
      console.error("Web3Forms error", web3Res.status, JSON.stringify(web3Data).slice(0, 300));
      return json({ ok: false, error: "send" }, 502);
    }

    return json({ ok: true });
  }

  if (env.FORMSUBMIT_ENABLED === "true" && to[0]) {
    const formSubmitUrl = env.FORMSUBMIT_ENDPOINT || `https://formsubmit.co/${to[0]}`;
    const formBody = new URLSearchParams();
    formBody.set("_subject", `Nuevo contacto web: ${subject}`);
    formBody.set("_template", "table");
    formBody.set("_captcha", "false");
    formBody.set("_replyto", email);
    formBody.set("Nombre", name);
    formBody.set("Email", email);
    formBody.set("Telefono", phone);
    formBody.set("Asunto", subject);
    formBody.set("Mensaje", message);
    formBody.set("Recibido", submittedAt);
    formBody.set("IP", ip || "No disponible");
    formBody.set("Navegador", userAgent || "No disponible");

    try {
      const fsRes = await fetch(formSubmitUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formBody,
      });
      if (!fsRes.ok) {
        console.error("FormSubmit error", fsRes.status);
        return json({ ok: false, error: "send" }, 502);
      }
      return json({ ok: true });
    } catch (error) {
      console.error("FormSubmit request failed", error);
      return json({ ok: false, error: "send" }, 502);
    }
  }

  console.error("Missing RESEND_API_KEY and FORMSUBMIT_ENABLED");
  return json({ ok: false, error: "config" }, 503);
}
