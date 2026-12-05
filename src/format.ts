/** 24-hour or 12-hour, whichever the phone uses. */
export const clock = (time: string | Date) => new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
