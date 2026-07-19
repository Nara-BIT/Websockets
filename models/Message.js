import fs from 'fs/promises';
import path from 'path';

// Define the path to our local JSON database file
const FILE_PATH = path.resolve('messages.json');

export const Message = {
  /**
   * Appends a new message to the local JSON array
   */
  create: async ({ sender, text }) => {
    let messages = [];

    // 1. Read existing messages if the file exists
    try {
      const fileData = await fs.readFile(FILE_PATH, 'utf-8');
      messages = JSON.parse(fileData);
    } catch (error) {
      // If the file doesn't exist yet (ENOENT), we start fresh with an empty array
      if (error.code !== 'ENOENT') throw error;
    }

    // 2. Format the new message item (mocking MongoDB fields)
    const newMessage = {
      _id: Math.random().toString(36).substring(2, 11), // Quick unique ID string
      sender,
      text,
      timestamp: new Date().toISOString()
    };

    // 3. Add to array and save back to disk
    messages.push(newMessage);
    await fs.writeFile(FILE_PATH, JSON.stringify(messages, null, 2), 'utf-8');

    return newMessage;
  },

  /**
   * Reads and returns all saved messages
   */
  find: async () => {
    try {
      const fileData = await fs.readFile(FILE_PATH, 'utf-8');
      return JSON.parse(fileData);
    } catch (error) {
      if (error.code === 'ENOENT') return [];
      throw error;
    }
  }
};