/**
 * Based on: https://socket.io/how-to/use-with-react
 */
type SocketEventsProps = {
  events: Array<any>; //Not sure what this type should be
};

export function SocketEvents({ events }: SocketEventsProps) {
  return (
    <ul>
      {events.map((event, index) => (
        <li key={index}>{event}</li>
      ))}
    </ul>
  );
}
