/**
 * Plantilla HTML del correo de entrega de e-book (sin lectura de disco en runtime).
 * Usa el mismo mini-motor que {@link ../lib/ebook-email.ts}.
 */

export const EBOOK_DELIVERY_EMAIL_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Tu e-book — Dulces Antojos</title>
</head>
<body style="margin:0;padding:0;background-color:#0d0b0a;font-family:Georgia,'Times New Roman',serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#0d0b0a;padding:24px 12px;">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#161311;border:1px solid #c9a227;border-radius:12px;overflow:hidden;">
        <tr>
          <td style="background:linear-gradient(135deg,#1a1510 0%,#2a2218 100%);padding:28px 24px;text-align:center;border-bottom:1px solid #c9a22740;">
            <p style="margin:0 0 8px;font-size:11px;letter-spacing:4px;text-transform:uppercase;color:#c9a227;">Dulces Antojos</p>
            <h1 style="margin:0;font-size:26px;font-weight:400;color:#f5f0e8;font-family:Georgia,serif;">¡Gracias por tu compra! 🎂</h1>
          </td>
        </tr>
        <tr>
          <td style="padding:28px 24px;color:#e8e0d4;font-size:16px;line-height:1.65;">
            <p style="margin:0 0 16px;">Hola <strong style="color:#f5f0e8;">{{customer_name}}</strong>,</p>
            {{#if pdf_attached}}
            <p style="margin:0 0 20px;">Con mucho cariño desde Santiago, te enviamos tu e-book <strong style="color:#c9a227;">{{ebook_title}}</strong>. Lo encontrarás <strong>adjunto en este correo</strong> (PDF) y también con el botón de descarga abajo.</p>
            {{else}}
            <p style="margin:0 0 20px;">Con mucho cariño desde Santiago, te enviamos tu e-book <strong style="color:#c9a227;">{{ebook_title}}</strong>. Por el tamaño del archivo, el PDF <strong>no va adjunto</strong>: usa el botón dorado de abajo para descargarlo (enlace seguro 7 días).</p>
            {{/if}}
            {{#if cover_url}}
            <p style="margin:0 0 20px;text-align:center;">
              <img src="{{cover_url}}" alt="{{ebook_title}}" width="200" style="max-width:200px;width:100%;border-radius:8px;border:1px solid #c9a22755;" />
            </p>
            {{/if}}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#1e1915;border-radius:8px;border:1px solid #333;margin-bottom:20px;">
              <tr>
                <td style="padding:16px 18px;font-size:14px;">
                  <p style="margin:0 0 8px;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#888;">Resumen</p>
                  <p style="margin:0;color:#f5f0e8;"><strong>{{ebook_title}}</strong></p>
                  <p style="margin:8px 0 0;color:#c9a227;">{{amount_fmt}} · Pedido #{{order_id}}</p>
                </td>
              </tr>
            </table>
            {{#if download_url}}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
              <tr>
                <td align="center">
                  <a href="{{download_url}}" style="display:inline-block;background:#c9a227;color:#0d0b0a;text-decoration:none;font-weight:bold;font-size:15px;padding:14px 28px;border-radius:8px;font-family:Arial,sans-serif;">Descargar PDF (enlace 7 días)</a>
                </td>
              </tr>
            </table>
            <p style="margin:0 0 16px;font-size:13px;color:#aaa;text-align:center;">Guárdalo en tu dispositivo; el enlace es válido 7 días.</p>
            {{/if}}
            <p style="margin:0 0 12px;font-size:14px;color:#ccc;"><strong>Tip:</strong> Si no ves el PDF, revisa la carpeta <em>Spam</em> o <em>Promociones</em>.</p>
            <p style="margin:0;font-size:14px;color:#aaa;">Cualquier duda, respóndenos a este correo o escríbenos por WhatsApp. ¡Que disfrutes cocinando!</p>
            <p style="margin:24px 0 0;font-size:14px;color:#c9a227;">Con amor,<br /><strong>Equipo Dulces Antojos</strong></p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 24px;text-align:center;background:#0f0d0c;border-top:1px solid #333;font-size:11px;color:#666;">
            Santiago, Chile · dulcesantojos.cl
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;