<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1FxgyALlRwRU6aBCXsSOplp1xyu-Nwi71

## Run Locally

**Prerequisites:** [Node.js](https://nodejs.org/) (v18 or higher is recommended) and [Git](https://git-scm.com/).

1.  **Clone the Repository**

    ```bash
    # Replace <your-repository-url> with the actual URL from your Git provider
    git clone <your-repository-url>
    cd offline-classroom-hub
    ```

2.  **Install Dependencies**

    From the project's root directory, run the following command. This will install all necessary packages.
    ```bash
    npm install
    ```

3.  **Set Up Environment Variables**

    Create a local environment file by copying the provided example file.

    On Windows (Command Prompt):
    ```cmd
    copy .env.example .env.local
    ```

    On Linux, macOS, or Git Bash on Windows:
    ```bash
    cp .env.example .env.local
    ```

    Now, open the newly created `.env.local` file and add your unique Gemini API key.
    ```
    GEMINI_API_KEY=YOUR_API_KEY_HERE
    ```

4.  **Run the Development Server**

    ```bash
    npm run dev
    ```
    The application should now be running. Open your browser and navigate to the local address shown in your terminal (usually `http://localhost:5173`).

### Troubleshooting

If you encounter errors after running `npm install` (for example, related to `rollup`), try the following "deep clean" process:

1.  Delete the `node_modules` folder and the `package-lock.json` file.
2.  Force clean the npm cache:
    ```bash
    npm cache clean --force
    ```
3.  Try installing the dependencies again:
    ```bash
    npm install
    ```
