import "server-only";
import { google } from "googleapis";

export type CreatedMeetSpace = {
  meetingUri: string;
  spaceName: string;
};

/**
 * Creates an open Google Meet space via Meet REST API v2 (`spaces.create`)
 * using OAuth 2.0 refresh token credentials from environment variables.
 */
export async function createMeetSpace(): Promise<CreatedMeetSpace> {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN?.trim();

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "Google Meet API credentials are not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REFRESH_TOKEN.",
    );
  }

  const auth = new google.auth.OAuth2(clientId, clientSecret);
  auth.setCredentials({ refresh_token: refreshToken });

  const meet = google.meet({ version: "v2", auth });
  const response = await meet.spaces.create({
    requestBody: {
      config: {
        accessType: "OPEN",
      },
    },
  });

  const meetingUri = response.data.meetingUri;
  const spaceName = response.data.name;

  if (!meetingUri || !spaceName) {
    throw new Error("Google Meet API did not return meetingUri and space name.");
  }

  return { meetingUri, spaceName };
}
