// Error bisnis dengan status HTTP; dibaca oleh error handler di app.ts.
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
