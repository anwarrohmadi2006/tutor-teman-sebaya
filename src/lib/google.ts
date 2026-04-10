import { google } from 'googleapis'

function getAuth() {
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n')
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL

  if (!privateKey || !clientEmail) {
    throw new Error('Google service account credentials not configured')
  }

  return new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/calendar'],
  })
}

export async function createCalendarEvent(
  summary: string,
  description: string,
  startTime: Date,
  endTime: Date,
  meetLink?: string
): Promise<string> {
  const auth = getAuth()
  const calendar = google.calendar({ version: 'v3', auth })
  const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary'

  const event: any = {
    summary,
    description,
    start: {
      dateTime: startTime.toISOString(),
      timeZone: 'Asia/Jakarta',
    },
    end: {
      dateTime: endTime.toISOString(),
      timeZone: 'Asia/Jakarta',
    },
    conferenceData: meetLink
      ? undefined
      : {
          createRequest: {
            requestId: `tts-${Date.now()}`,
            conferenceSolutionKey: { type: 'hangoutsMeet' },
          },
        },
  }

  const response = await calendar.events.insert({
    calendarId,
    requestBody: event,
    conferenceDataVersion: meetLink ? 0 : 1,
  })

  const eventId = response.data.id!
  const generatedMeetLink = response.data.hangoutLink

  if (generatedMeetLink && !meetLink) {
    await calendar.events.patch({
      calendarId,
      eventId,
      requestBody: {
        description: `${description}\n\nGoogle Meet: ${generatedMeetLink}`,
      },
    })
  }

  return eventId
}

export async function deleteCalendarEvent(eventId: string): Promise<void> {
  const auth = getAuth()
  const calendar = google.calendar({ version: 'v3', auth })
  const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary'

  await calendar.events.delete({
    calendarId,
    eventId,
  })
}

export async function updateCalendarEvent(
  eventId: string,
  summary: string,
  description: string,
  startTime: Date,
  endTime: Date
): Promise<void> {
  const auth = getAuth()
  const calendar = google.calendar({ version: 'v3', auth })
  const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary'

  await calendar.events.patch({
    calendarId,
    eventId,
    requestBody: {
      summary,
      description,
      start: {
        dateTime: startTime.toISOString(),
        timeZone: 'Asia/Jakarta',
      },
      end: {
        dateTime: endTime.toISOString(),
        timeZone: 'Asia/Jakarta',
      },
    },
  })
}
