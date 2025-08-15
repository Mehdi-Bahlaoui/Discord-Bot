import 'dotenv/config';
import { Client, GatewayIntentBits } from 'discord.js';

const token = process.env.DISCORD_TOKEN;
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

async function updateCountdownCategory() {
  try {
    // Challenge start date: July 25, 2025
    const startDate = new Date('2025-07-25');
    const today = new Date();
    
    // Calculate the difference in days
    const timeDifference = today.getTime() - startDate.getTime();
    const daysDifference = Math.floor(timeDifference / (1000 * 3600 * 24)) + 1; // +1 because day 1 is the start date
    
    // Ensure we don't go beyond day 100
    const currentDay = Math.min(daysDifference, 100);
    
    const newCategoryName = `☘️Day-${currentDay}/100-Challenge☘️`;
    
    // Loop through all guilds the bot is in
    for (const guild of client.guilds.cache.values()) {
      // Find the countdown category (looking for categories that start with the trophy emoji or contain "Challenge")
      const countdownCategory = guild.channels.cache.find(
        channel => channel.type === 4 && // 4 is for category channels
        (channel.name.startsWith('☘️') || 
         channel.name.includes('Challenge'))
      );
      
      if (countdownCategory) {
        // Update the category name
        await countdownCategory.setName(newCategoryName);
        console.log(`Updated category in ${guild.name}: ${newCategoryName}`);
      } else {
        console.log(`No challenge category found in ${guild.name}`);
      }
    }
  } catch (error) {
    console.error('Error updating countdown category:', error);
  }
}

// Function to schedule daily updates at 5 AM
function scheduleDailyUpdate() {
  const now = new Date();
  const next5AM = new Date();
  
  // Set to 5 AM today
  next5AM.setHours(5, 0, 0, 0);
  
  // If it's already past 5 AM today, schedule for tomorrow
  if (now > next5AM) {
    next5AM.setDate(next5AM.getDate() + 1);
  }
  
  const timeUntil5AM = next5AM.getTime() - now.getTime();
  
  console.log(`Next update scheduled for: ${next5AM.toLocaleString()}`);
  
  // Schedule the first update
  setTimeout(() => {
    updateCountdownCategory();
    
    // Then set up daily interval (24 hours = 24 * 60 * 60 * 1000 ms)
    setInterval(updateCountdownCategory, 24 * 60 * 60 * 1000);
  }, timeUntil5AM);
}

// Log when the bot is ready
client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}!`);
  
  // Update immediately when bot starts
  updateCountdownCategory();
  
  // Schedule daily updates at 5 AM
  scheduleDailyUpdate();
});

// Respond to messages
client.on('messageCreate', (message) => {
  if (message.content === '!ping') {
    message.reply('Pong!');
  }
  
  // Command to manually update countdown
  if (message.content === '!updatechallenge') {
    if (message.member.permissions.has('MANAGE_CHANNELS')) {
      updateCountdownCategory();
      message.reply('Challenge day counter updated!');
    } else {
      message.reply('You need "Manage Channels" permission to use this command.');
    }
  }
  
  // Command to check current day
  if (message.content === '!challengeday') {
    const startDate = new Date('2025-07-25');
    const today = new Date();
    const timeDifference = today.getTime() - startDate.getTime();
    const daysDifference = Math.floor(timeDifference / (1000 * 3600 * 24)) + 1;
    const currentDay = Math.min(daysDifference, 100);
    
    message.reply(`Today is Day ${currentDay} of the 100-Day Challenge! ☘️`);
  }
});

client.on('error', (error) => {
  console.error('Discord client error:', error);
});
process.on('unhandledRejection', (error) => {
  console.error('Unhandled promise rejection:', error);
});

client.login(token);