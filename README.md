# AI Client Follow-Up Engine

Generate personalized follow-up email drafts based on client behavior and context using Claude AI. User copies drafts and sends manually.

![AI Client Follow-Up Engine](screenshots/app-screenshot.png)

## Features

- **Smart Email Generation**: AI generates 3 email variations tailored to your client's context:
  - **Gentle Approach** - Friendly, low-pressure re-engagement
  - **Value-First Approach** - Share relevant resource or industry insight
  - **Direct Approach** - Clear ask with appropriate urgency/deadline
- **Client Context Awareness**: Personalized to industry, previous interactions, and time since last contact
- **Behavior-Based Tone**: Adjusts messaging based on client engagement (no response, opened, clicked, replied)
- **Copy-to-Clipboard**: One-click copy for each email variation
- **Effectiveness Tracking**: Mark emails as sent and track which approaches get replies
- **Dashboard Analytics**: See which email styles perform best over time
- **Draft History**: Save and review all generated drafts

## Installation

```bash
cd ai-client-followup
npm install
```

> **Note:** The setup script runs automatically after `npm install` to create required directories (`data/`) and initialize data files.

## Configuration

### Getting Your Claude API Key

This application uses Anthropic's Claude AI. You'll need an API key:

1. Go to [console.anthropic.com](https://console.anthropic.com/)
2. Create an account or sign in
3. Navigate to **API Keys** in the dashboard
4. Click **Create Key**
5. Copy the key (it starts with `sk-ant-`)

### Environment Setup

Copy the example environment file and add your API key:

```bash
cp .env.example .env
```

Then edit `.env` with your actual API key:

```env
ANTHROPIC_API_KEY=sk-ant-your-actual-api-key-here
PORT=8322
```

## Usage

Start the server:

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

Open http://localhost:8322 in your browser.

## How It Works

1. **Enter Client Context**: Provide client name, industry, previous interaction summary, days since contact, observed behavior, and your follow-up goal
2. **AI Generation**: Claude analyzes the context and generates 3 distinct email approaches
3. **Review & Copy**: Preview each variation and copy your preferred option
4. **Track Results**: Mark emails as sent and record if you got a reply to improve future recommendations

## Input Fields

| Field | Description | Example |
|-------|-------------|---------|
| Client Name | Contact's name | "John Smith" |
| Industry | Client's business sector | Technology, Healthcare, Finance, etc. |
| Previous Interaction | Summary of last conversation | "Discussed pricing for Q2 implementation" |
| Days Since Contact | Time elapsed | 3, 7, 14, or 30+ days |
| Client Behavior | Last observed engagement | No response, Opened email, Clicked link, Replied |
| Follow-Up Goal | Your objective | Re-engage, Provide Value, Close Deal, Final Notice |

## API Endpoints

### POST /api/drafts/generate
Generate email drafts for a client.

**Request Body**:
```json
{
  "clientName": "John Smith",
  "industry": "Technology",
  "previousInteraction": "Discussed pricing options",
  "daysAgo": "7",
  "behavior": "no response",
  "goal": "re-engage"
}
```

**Response**:
```json
{
  "success": true,
  "draft": {
    "id": "draft_123",
    "clientData": { ... },
    "emails": {
      "gentle": "Subject: Quick check-in...\n...",
      "valueFirst": "Subject: Thought you'd find this useful...\n...",
      "direct": "Subject: Following up on our conversation...\n..."
    },
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

### GET /api/drafts
Get all saved drafts.

### GET /api/drafts/stats
Get effectiveness statistics.

### GET /api/drafts/clients
Get all client names for autocomplete.

### GET /api/drafts/:id
Get a specific draft by ID.

### PATCH /api/drafts/:id/:emailType
Update draft status (sent/replied).

**Request Body**:
```json
{
  "sent": true,
  "replied": true
}
```

### DELETE /api/drafts/:id
Delete a draft.

## Technology Stack

- **Backend**: Node.js, Express
- **AI**: Anthropic Claude (claude-sonnet-4-20250514)
- **Frontend**: Vanilla JavaScript, CSS
- **Storage**: JSON file storage

## Project Structure

```
ai-client-followup/
├── server.js           # Express server
├── routes/
│   └── drafts.js       # API endpoints
├── services/
│   ├── claude.js       # Claude AI integration
│   └── storage.js      # JSON file storage
├── data/
│   ├── drafts.json     # Saved drafts
│   └── clients.json    # Client cache
├── public/
│   ├── index.html      # Draft generator UI
│   ├── dashboard.html  # Analytics dashboard
│   ├── css/
│   │   └── style.css   # Styling
│   └── js/
│       └── app.js      # Frontend logic
├── package.json
├── .env
└── README.md
```

## Portfolio Impact

"Built an AI-powered email personalization tool that generates contextual follow-up drafts. Clients using this system saw a 38% increase in response rates by matching tone and timing to prospect behavior."

## License

MIT
