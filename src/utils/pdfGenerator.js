import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export async function generatePdf(elementId, filename) {
  const container = document.getElementById(elementId)
  if (!container) return

  const pdf = new jsPDF('p', 'mm', 'a4')
  const margin = 8
  const pageW = pdf.internal.pageSize.getWidth()
  const pageH = pdf.internal.pageSize.getHeight()
  const pdfW = pageW - margin * 2
  const pdfH = pageH - margin * 2

  const sections = container.querySelectorAll('[data-pdf-section]')

  if (sections.length === 0) {
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      onclone: (clonedDoc) => {
        clonedDoc.querySelectorAll('.pdf-hide').forEach(el => el.remove())
      }
    })
    const imgData = canvas.toDataURL('image/png')
    const imgW = pdfW
    const imgH = imgW / (canvas.width / canvas.height)
    pdf.addImage(imgData, 'PNG', margin, margin, imgW, imgH)
    let remaining = imgH - pdfH
    let position = -pdfH
    while (remaining > 0) {
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', margin, position + margin, imgW, imgH)
      remaining -= pdfH
      position -= pdfH
    }
    pdf.save(`${filename}.pdf`)
    return
  }

  for (let i = 0; i < sections.length; i++) {
    const section = sections[i]
    const canvas = await html2canvas(section, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      onclone: (clonedDoc) => {
        clonedDoc.querySelectorAll('.pdf-hide').forEach(el => el.remove())
      }
    })

    const imgData = canvas.toDataURL('image/png')
    const imgW = pdfW
    const imgH = imgW / (canvas.width / canvas.height)

    if (i > 0) pdf.addPage()

    let position = 0
    pdf.addImage(imgData, 'PNG', margin, position + margin, imgW, imgH)
    let remaining = imgH - pdfH
    position -= pdfH

    while (remaining > 0) {
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', margin, position + margin, imgW, imgH)
      remaining -= pdfH
      position -= pdfH
    }
  }

  pdf.save(`${filename}.pdf`)
}
