# TechDaily Generator

## Project Purpose

TechDaily Generator is a web application that automatically generates and showcases daily AI tools and productivity apps. The app leverages Google's Generative AI (Gemini) to create realistic, innovative technology descriptions across various categories like AI Tools, Productivity Apps, Automation Software, and more. It's designed to inspire users with cutting-edge tech ideas and help them stay updated with the latest trends in technology and automation.

## Project Story

The idea for TechDaily Generator was born from the need to keep up with the rapidly evolving landscape of AI and productivity tools. In a world where new technologies emerge daily, it can be overwhelming to track all the innovations. This project started as a simple script to generate sample tech descriptions but evolved into a full-fledged web application with:

- **Automated Daily Generation**: Uses cron jobs to generate fresh content every day at a scheduled time
- **Web Interface**: Clean, responsive frontend for browsing today's technologies and historical archives
- **Admin Panel**: Configuration interface for API keys, generation settings, and manual controls
- **API Backend**: RESTful endpoints for data access and generation
- **Data Persistence**: JSON-based storage system for generated technologies

The application serves as both a showcase of AI capabilities and a practical tool for developers, entrepreneurs, and tech enthusiasts to discover new ideas and stay inspired.

## Technologies Used

### Backend
- **Node.js**: Runtime environment for the server
- **Express.js**: Web framework for building REST APIs
- **Google Generative AI (Gemini)**: AI model for generating technology descriptions
- **node-cron**: Task scheduling for automated daily generation
- **CORS**: Cross-origin resource sharing middleware
- **dotenv**: Environment variable management

### Frontend
- **HTML5**: Structure and content
- **CSS3**: Styling with modern design principles
- **Vanilla JavaScript**: Client-side functionality
- **Font Awesome**: Icons and visual elements
- **Google Fonts (Inter)**: Typography

### Data Storage
- **JSON Files**: Simple file-based storage for generated technologies
- **Local Storage**: Client-side caching for improved performance

## Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd tech-daily-generator
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the root directory:
   ```
   GOOGLE_AI_API_KEY=your_google_ai_api_key_here
   PORT=3000
   UPDATE_TIME=22:00
   TECH_COUNT=10
   TIMEZONE=Asia/Colombo
   ```

4. **Start the application**:
   ```bash
   npm start
   ```
   Or for development:
   ```bash
   npm run dev
   ```

5. **Access the application**:
   - Main site: http://localhost:3000
   - Admin panel: http://localhost:3000/admin.html

## Usage

### Main Interface
- View today's generated technologies
- Browse historical archives
- Refresh content manually

### Admin Panel
- Configure Google AI API key
- Set generation schedule and parameters
- Manually trigger content generation
- Test API connectivity
- Clear cached data

## API Endpoints

- `GET /api/technologies/today` - Get today's technologies
- `GET /api/technologies/archive` - Get historical data
- `POST /api/generate` - Manually generate new technologies
- `POST /api/clear-cache` - Clear all stored data
- `POST /api/test-connection` - Test Google AI API connection

## Features

- **Automated Generation**: Daily content generation using AI
- **Responsive Design**: Works on desktop and mobile devices
- **Admin Controls**: Full configuration through web interface
- **Data Archiving**: Historical technology data storage
- **Error Handling**: Graceful fallbacks and error recovery
- **Security Headers**: Basic security measures implemented

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Future Enhancements

- User authentication and personalization
- Social sharing features
- Advanced filtering and search
- Integration with external tech news APIs
- Mobile app development
- Multi-language support

---

*Powered by Google AI • Built with Node.js & Express*
