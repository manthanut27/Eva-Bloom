# Scaffold Script Documentation

The `scaffold.js` script is a utility built with Node.js to automate the file creation process for the frontend React application. Specifically, it rapidly generates boilerplate code for the various pages required in the UI architecture, establishing the directory structure immediately.

## What it Does

When executed, the script essentially:
1. Targets the `client/src/pages` directory in the project.
2. Iterates over a predefined list of required user interface pages (like `auth/Login.jsx`, `admin/Dashboard.jsx`, or `customer/Checkout.jsx`).
3. Checks whether the specific subdirectories and the files themselves already exist.
4. Generates a boilerplate functional React component containing basic UI structure and styling (Tailwind CSS and custom `eva-*` theme classes) for each page.
5. Writes the file to the disk if it doesn't already exist, ensuring it won't overwrite or erase any existing code someone might have worked on.

## How it Works in Detail

### 1. Module Imports
The script relies on two built-in Node.js modules:
- `fs`: The File System module used to interact with the local operating system, allowing it to check if directories exist, make new directories, and write new files.
- `path`: Used to safely combine and resolve file paths regardless of the operating system (e.g., Windows vs macOS/Linux slash directions).

### 2. Base Path Definition
```javascript
const basePath = path.join(__dirname, 'client', 'src', 'pages');
```
It sets the working base directory relative to the current folder (`__dirname`). This ensures that all components created will be correctly placed inside the React frontend's `src/pages` directory.

### 3. File List Array (`filesToCreate`)
This is an array of string paths representing all the views currently mapped out for the application, categorized logically:
* **Root Pages**: e.g., `SharedWishlist.jsx`
* **Auth**: `Login`, `Register`, `ForgotPassword`
* **Customer**: `Checkout`, `OrderSuccess`, `MyWishlist`, `ProfileSettings`, etc.
* **Admin**: `Dashboard`, `ProductList`, `ReturnRequests`, `Customers`, etc.

### 4. Processing the Files
The core logic relies on a loop (`filesToCreate.forEach()`) that performs the following steps for every item in the list:
- **Path Resolution**: Constructs the absolute path for the file (`fullPath`) and figures out its directory (`dir`).
- **Directory Creation**: 
  ```javascript
  if (!fs.existsSync(dir)) { fs.mkdirSync(dir, { recursive: true }); }
  ```
  If the target folder doesn't exist (like `client/src/pages/admin`), it creates it. The `{ recursive: true }` option ensures nested folders are created safely.
- **Component Naming**: Extracts the filename without the `.jsx` extension to be used as the React component's function name.
- **Content Generation**: Uses template literals to create a standard React component structure. The generated file includes standard layout classes (`min-h-screen`, container boundaries) and a placeholder text stating which page it is.
- **File Writing**: 
  ```javascript
  if (!fs.existsSync(fullPath)) {
    fs.writeFileSync(fullPath, content);
  }
  ```
  This is the safety check—it will only write the boilerplate code if the file does not already exist.

### 5. Logging output
It prints terminal messages to easily monitor exactly what the script is doing. Once finished, it prints `Scaffolding complete.`.

## How to use it

1. Open a terminal at the root of the project (where `scaffold.js` is located).
2. Ensure you have Node.js installed.
3. Run the script with the following command:
   ```bash
   node scaffold.js
   ```
4. Verify the output. You should see a list of newly created files or "Skipped" messages if you've already run it before.
5. Navigate to `client/src/pages` to see your generated React components and begin adding actual functionality to them.
