# Portfolio Website - EmailJS Setup Guide

## Email Configuration Required

The contact form is ready, but you need to set up EmailJS to enable email functionality.

### Steps to Configure EmailJS:

1. **Create an EmailJS Account**
   - Go to [https://www.emailjs.com/](https://www.emailjs.com/)
   - Sign up for a free account

2. **Create an Email Service**
   - Click on "Email Services" in the dashboard
   - Add a new service (Gmail, Outlook, etc.)
   - Note down your **Service ID**

3. **Create an Email Template**
   - Go to "Email Templates"
   - Click "Create New Template"
   - Use these variables in your template:
     ```
     From: {{from_name}}
     Email: {{from_email}}
     Message: {{message}}
     ```
   - Note down your **Template ID**

4. **Get Your Public Key**
   - Go to "Account" > "General"
   - Find your **Public Key**

5. **Update the Contact Component**
   - Open `components/Contact.tsx`
   - Find lines 23-25 and replace with your credentials:
     ```typescript
     const serviceId = 'YOUR_SERVICE_ID';      // Replace with your Service ID
     const templateId = 'YOUR_TEMPLATE_ID';    // Replace with your Template ID
     const publicKey = 'YOUR_PUBLIC_KEY';      // Replace with your Public Key
     ```

6. **Test the Form**
   - Run `npm run dev`
   - Fill out the contact form
   - Check if the email arrives at paulagnik9@gmail.com

### Alternative: Environment Variables (Recommended for Production)

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_EMAILJS_SERVICE_ID=your_service_id
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=your_template_id
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=your_public_key
```

Then update Contact.tsx to use:
```typescript
const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!;
const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!;
const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!;
```

## Personalization Checklist

- [ ] Replace "John Doe" with your actual name in Hero.tsx
- [ ] Update the GitHub link in Hero.tsx (line 29)
- [ ] Add your real GitHub, LinkedIn, Twitter links in Contact.tsx
- [ ] Update project descriptions in Projects.tsx with your actual projects
- [ ] Add your resume PDF to the public folder
- [ ] Update the resume button link in Contact.tsx
- [ ] Change location in Contact.tsx if needed (currently "San Francisco, CA")

## Running the Project

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view your portfolio.

## Deployment to Vercel

1. Push your code to GitHub
2. Go to [https://vercel.com](https://vercel.com)
3. Import your repository
4. Add environment variables (EmailJS credentials)
5. Deploy!
