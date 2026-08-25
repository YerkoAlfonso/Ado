const { mdToPdf } = require('md-to-pdf');
const fs = require('fs');
const path = require('path');

const mdPath = path.join(__dirname, 'manual.md');
const cssPath = path.join(__dirname, 'style.css');
const outputPath = path.join(__dirname, 'NeuroMosaico-Manual-Usuario.pdf');

async function generate() {
  console.log('Leyendo archivos...');
  const mdContent = fs.readFileSync(mdPath, 'utf8');
  const cssContent = fs.readFileSync(cssPath, 'utf8');

  console.log('Generando PDF...');
  const pdf = await mdToPdf(
    { content: mdContent },
    {
      pdf_options: {
        format: 'A4',
        margin: { top: '2cm', bottom: '2cm', left: '2.5cm', right: '2.5cm' },
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: '<span></span>',
        footerTemplate: `
          <div style="width: 100%; font-size: 9px; color: #999; padding: 0 2.5cm; display: flex; justify-content: space-between;">
            <span>NeuroMosaico — Manual de Usuario</span>
            <span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span>
          </div>
        `,
      },
      stylesheet: [cssPath],
      css: cssContent,
    }
  );

  fs.writeFileSync(outputPath, pdf.content);
  console.log(`PDF generado exitosamente: ${outputPath}`);
}

generate().catch(err => {
  console.error('Error al generar el PDF:', err);
  process.exit(1);
});
