# Agent CLI - WebSocket Client

A command-line interface tool for interacting with the AI agent WebSocket API.

## Features

- Interactive chat interface with the AI agent
- Real-time streaming responses
- Automatic retry logic (3 attempts)
- Initial connection delay (3 seconds)
- Connection timeout handling (5 seconds per attempt)
- API key authentication support

## Prerequisites

- Node.js installed
- The server running at `ws://localhost:3000/agents/stream` (or custom URL)
- API key configured in environment variables

## Installation

From the project root:

```bash
npm install
```

## Configuration

Set up your environment variables by copying the `.env.example` file:

```bash
cp .env.example .env
```

Then edit `.env` and set your API key:

```
API_KEY=your-secret-api-key-here
```

### Environment Variables

- `API_KEY` - Required for authentication with the WebSocket API
- `WS_URL` - Optional. WebSocket endpoint URL (default: `ws://localhost:3000/agents/stream`)

## Usage

### Run the CLI

From the project root:

```bash
npm run cli
```

Or with custom environment variables:

```bash
API_KEY=your-key WS_URL=ws://localhost:3000/agents/stream npm run cli
```

### Interaction

1. The CLI will wait 3 seconds before attempting to connect
2. Once connected, you can type your questions or commands
3. The agent will respond with streaming text
4. Type `exit` or `quit` to close the connection

### Example Session

```
==================================================
        Agent CLI - WebSocket Client
==================================================

Type 'exit' or 'quit' to close the connection.

Waiting 3 seconds before connecting...

Connecting to ws://localhost:3000/agents/stream...
Connected to agent!

You: What customers do we have?

Agent: [Streaming response from AI agent...]

You: exit
Goodbye!
```

## Error Handling

- **Connection timeout**: Each connection attempt times out after 5 seconds
- **Retry logic**: Automatically retries 3 times with 2-second delays between attempts
- **Missing API key**: Shows a warning if `API_KEY` is not set
- **Server unavailable**: Displays helpful error message after all retry attempts fail

## Development

### Run in development mode

```bash
cd apps/cli
npm run dev
```

### Build

```bash
npm run build
```

### Type checking

```bash
npm run check-types
```

## WebSocket Protocol

The CLI expects the following message types from the server:

### Incoming Messages

- `answerChunk`: Streaming response content
  ```json
  {
    "type": "answerChunk",
    "content": "response text..."
  }
  ```

- `answerComplete`: Signals end of response
  ```json
  {
    "type": "answerComplete"
  }
  ```

- `error`: Error message from server
  ```json
  {
    "type": "error",
    "message": "error description"
  }
  ```

### Outgoing Messages

The CLI sends plain text messages (user input) to the WebSocket server.

## Troubleshooting

**Connection fails immediately**
- Ensure the server is running: `npm run dev:server`
- Check that the WebSocket URL is correct
- Verify your API key is set in the environment

**Authentication errors**
- Confirm your `API_KEY` environment variable is set
- Check that the API key matches the server's expected key

**Timeout errors**
- The server may be slow to start - the CLI will retry automatically
- Check server logs for any errors
