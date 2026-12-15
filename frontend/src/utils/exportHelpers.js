export function exportToCsv(filename, headers, rows) {
  const escapeCell = (value) => {
    const str = String(value ?? '')
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replaceAll('"', '""')}"`
    }
    return str
  }

  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ]
  const csvContent = `\uFEFF${csvLines.join('\n')}`
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportReportPdf() {
  window.print()
}

export async function downloadTicketPdf(ticket, formattedDate, formattedFee) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  doc.setFillColor(16, 55, 102)
  doc.rect(0, 0, 210, 46, 'F')

  doc.setTextColor(245, 158, 11)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.text('MEDIFLOW • E-TIKET ANTREAN DIGITAL KLINIK', 16, 15)

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.text(`Antrean: ${ticket.queueNumber || '-'}`, 16, 28)

  doc.setFontSize(11)
  doc.text(`Kode Booking: ${ticket.bookingCode || '-'}`, 16, 37)

  doc.setTextColor(15, 23, 42)
  doc.setFontSize(13)
  doc.text('Detail Kunjungan Pasien', 16, 60)

  doc.setDrawColor(226, 232, 240)
  doc.line(16, 64, 194, 64)

  const rows = [
    ['Nama Pasien', ticket.patientName || '-'],
    ['No. Rekam Medis', ticket.mrn || '-'],
    ['Poliklinik Tujuan', `${ticket.clinicName || '-'} (${ticket.room || '-'})`],
    ['Dokter Pemeriksa', ticket.doctorName || '-'],
    ['Tanggal Kunjungan', formattedDate || ticket.date || '-'],
    ['Sesi & Jam Praktik', `${ticket.sessionLabel || '-'} (${ticket.timeSlot || '-'})`],
    ['Status Reservasi', ticket.status || '-'],
    ['Status Antrean', ticket.queueStatus || '-'],
    ['Estimasi Biaya', formattedFee || '-'],
  ]

  let y = 74
  rows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.setTextColor(100, 116, 139)
    doc.text(label, 16, y)

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10.5)
    doc.setTextColor(15, 23, 42)
    doc.text(String(value), 74, y)
    y += 10
  })

  doc.setFillColor(254, 243, 199)
  doc.roundedRect(16, y + 4, 178, 22, 3, 3, 'F')
  doc.setTextColor(146, 64, 14)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9.5)
  doc.text('Panduan Check-In:', 21, y + 12)
  doc.setFont('helvetica', 'normal')
  doc.text(
    'Harap tiba 15 menit lebih awal dan tunjukkan kode booking di kiosk check-in atau loket klinik.',
    21,
    y + 19
  )

  doc.setTextColor(100, 116, 139)
  doc.setFontSize(8.5)
  doc.text(
    'Gedung Pusat Kesehatan MediFlow, Lt. 1-3 • Hotline 1500-119 • WhatsApp +62 811-2345-6789',
    16,
    282
  )

  const cleanCode = String(ticket.bookingCode || 'tiket').replace(/^#/, '')
  doc.save(`tiket-mediflow-${cleanCode}.pdf`)
}
