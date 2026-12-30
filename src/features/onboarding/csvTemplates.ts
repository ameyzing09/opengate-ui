export const RESIDENTS_CSV_TEMPLATE = `wing,flatNumber,occupancyStatus,primaryName,phone,email,residentType,vehiclePlates
A,101,OWNER_OCCUPIED,Riya Sharma,9876543210,riya@example.com,OWNER,MH12AB1234
`

export const DAILY_HELP_CSV_TEMPLATE = `fullName,role,phone,wing,flatNumber
Suresh Patil,HOUSEHELP,9876500011,A,101
`

export const VEHICLES_CSV_TEMPLATE = `wing,flatNumber,plateNumber,vehicleType,makeModel,stickerNumber
A,101,MH12AB1234,FOUR_WHEELER,Honda City,STK-101
`

export function downloadCsvTemplate(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
