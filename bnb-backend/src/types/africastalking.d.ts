declare module 'africastalking' {
  interface AfricasTalkingOptions {
    apiKey: string;
    username: string;
  }

  interface SmsClient {
    send(input: { to: string[]; message: string }): Promise<unknown>;
  }

  interface AfricasTalkingClient {
    SMS: SmsClient;
  }

  export default function africasTalking(options: AfricasTalkingOptions): AfricasTalkingClient;
}
