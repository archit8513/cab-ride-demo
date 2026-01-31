export const getRoomId = (requestId: string, cabId: string) => {
  return `${requestId}_${cabId}`
}
