const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: process.env.EMAIL_PORT === '465', // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: {
      rejectUnauthorized: false
    }
  });
};

// Send email function
const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"CP Acharya Classes" <${process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
      attachments: options.attachments || []
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log('Email sent successfully:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

// Send welcome email
const sendWelcomeEmail = async (user) => {
  try {
    await sendEmail({
      to: user.email,
      subject: 'Welcome to CP Acharya Classes!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to CP Acharya Classes!</h1>
          </div>
          <div style="padding: 30px; background: #f8f9fa;">
            <h2 style="color: #1e40af; margin-bottom: 20px;">Hello ${user.name}!</h2>
            <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
              Thank you for joining CP Acharya Classes! We're excited to have you as part of our educational community.
            </p>
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #2563eb; margin: 20px 0;">
              <h3 style="color: #1e40af; margin-top: 0;">Your Account Details:</h3>
              <p><strong>Name:</strong> ${user.name}</p>
              <p><strong>Email:</strong> ${user.email}</p>
              <p><strong>Role:</strong> ${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</p>
              <p><strong>Account Created:</strong> ${new Date().toLocaleDateString('en-US', { 
                timeZone: 'Asia/Kolkata',
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</p>
            </div>
            <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
              You can now access all our features including:
            </p>
            <ul style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
              <li>Browse and enroll in courses</li>
              <li>Upload and share educational content</li>
              <li>Connect with other students and teachers</li>
              <li>Track your learning progress</li>
            </ul>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:5000'}/dashboard" 
                 style="background-color: #2563eb; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Get Started
              </a>
            </div>
            <p style="color: #6b7280; font-size: 14px; text-align: center; margin-top: 30px;">
              If you have any questions, feel free to contact us at 
              <a href="mailto:info@cpacharyaclasses.com" style="color: #2563eb;">info@cpacharyaclasses.com</a>
            </p>
          </div>
          <div style="background: #1f2937; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;">
            <p style="color: #9ca3af; margin: 0; font-size: 14px;">
              © 2024 CP Acharya Classes. All rights reserved.
            </p>
          </div>
        </div>
      `
    });
  } catch (error) {
    console.error('Error sending welcome email:', error);
    throw error;
  }
};

// Send password reset email
const sendPasswordResetEmail = async (user, resetToken) => {
  try {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5000'}/reset-password/${resetToken}`;
    
    await sendEmail({
      to: user.email,
      subject: 'Password Reset Request - CP Acharya Classes',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Password Reset Request</h1>
          </div>
          <div style="padding: 30px; background: #f8f9fa;">
            <h2 style="color: #991b1b; margin-bottom: 20px;">Hello ${user.name}!</h2>
            <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
              We received a request to reset your password for your CP Acharya Classes account.
            </p>
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #dc2626; margin: 20px 0;">
              <h3 style="color: #991b1b; margin-top: 0;">Important:</h3>
              <p style="color: #374151; margin-bottom: 10px;">
                This password reset link will expire in 1 hour for security reasons.
              </p>
              <p style="color: #374151; margin-bottom: 0;">
                If you didn't request this password reset, please ignore this email.
              </p>
            </div>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="background-color: #dc2626; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Reset Password
              </a>
            </div>
            <p style="color: #6b7280; font-size: 14px; margin-bottom: 20px;">
              If the button above doesn't work, you can copy and paste this link into your browser:
            </p>
            <p style="color: #2563eb; font-size: 14px; word-break: break-all;">
              ${resetUrl}
            </p>
            <p style="color: #6b7280; font-size: 14px; text-align: center; margin-top: 30px;">
              For security, this link will expire in 1 hour.
            </p>
          </div>
          <div style="background: #1f2937; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;">
            <p style="color: #9ca3af; margin: 0; font-size: 14px;">
              © 2024 CP Acharya Classes. All rights reserved.
            </p>
          </div>
        </div>
      `
    });
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
};

// Send course enrollment confirmation
const sendEnrollmentConfirmation = async (user, course) => {
  try {
    await sendEmail({
      to: user.email,
      subject: `Course Enrollment Confirmation - ${course.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #059669 0%, #047857 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Enrollment Confirmed!</h1>
          </div>
          <div style="padding: 30px; background: #f8f9fa;">
            <h2 style="color: #047857; margin-bottom: 20px;">Hello ${user.name}!</h2>
            <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
              Congratulations! You have successfully enrolled in <strong>${course.title}</strong>.
            </p>
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #059669; margin: 20px 0;">
              <h3 style="color: #047857; margin-top: 0;">Course Details:</h3>
              <p><strong>Course:</strong> ${course.title}</p>
              <p><strong>Instructor:</strong> ${course.instructor.name}</p>
              <p><strong>Duration:</strong> ${course.formattedDuration}</p>
              <p><strong>Level:</strong> ${course.level.charAt(0).toUpperCase() + course.level.slice(1)}</p>
              <p><strong>Enrollment Date:</strong> ${new Date().toLocaleDateString('en-US', { 
                timeZone: 'Asia/Kolkata',
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</p>
            </div>
            <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
              You can now access all course materials and start learning!
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:5000'}/courses/${course.slug}" 
                 style="background-color: #059669; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Start Learning
              </a>
            </div>
            <p style="color: #6b7280; font-size: 14px; text-align: center; margin-top: 30px;">
              Happy learning! If you have any questions, contact us at 
              <a href="mailto:info@cpacharyaclasses.com" style="color: #059669;">info@cpacharyaclasses.com</a>
            </p>
          </div>
          <div style="background: #1f2937; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;">
            <p style="color: #9ca3af; margin: 0; font-size: 14px;">
              © 2024 CP Acharya Classes. All rights reserved.
            </p>
          </div>
        </div>
      `
    });
  } catch (error) {
    console.error('Error sending enrollment confirmation:', error);
    throw error;
  }
};

// Send course completion certificate
const sendCourseCompletionCertificate = async (user, course, completionDate) => {
  try {
    await sendEmail({
      to: user.email,
      subject: `Course Completion Certificate - ${course.title}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Course Completed! 🎉</h1>
          </div>
          <div style="padding: 30px; background: #f8f9fa;">
            <h2 style="color: #d97706; margin-bottom: 20px;">Congratulations ${user.name}!</h2>
            <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
              You have successfully completed <strong>${course.title}</strong>! This is a great achievement.
            </p>
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #f59e0b; margin: 20px 0;">
              <h3 style="color: #d97706; margin-top: 0;">Completion Details:</h3>
              <p><strong>Course:</strong> ${course.title}</p>
              <p><strong>Instructor:</strong> ${course.instructor.name}</p>
              <p><strong>Completion Date:</strong> ${completionDate.toLocaleDateString('en-US', { 
                timeZone: 'Asia/Kolkata',
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</p>
              <p><strong>Certificate ID:</strong> ${user._id}-${course._id}-${Date.now()}</p>
            </div>
            <p style="color: #374151; line-height: 1.6; margin-bottom: 20px;">
              You can now download your certificate and add this achievement to your portfolio.
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:5000'}/certificates/${course._id}" 
                 style="background-color: #f59e0b; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Download Certificate
              </a>
            </div>
            <p style="color: #6b7280; font-size: 14px; text-align: center; margin-top: 30px;">
              Keep up the great work! Consider enrolling in another course to continue your learning journey.
            </p>
          </div>
          <div style="background: #1f2937; padding: 20px; text-align: center; border-radius: 0 0 10px 10px;">
            <p style="color: #9ca3af; margin: 0; font-size: 14px;">
              © 2024 CP Acharya Classes. All rights reserved.
            </p>
          </div>
        </div>
      `
    });
  } catch (error) {
    console.error('Error sending completion certificate:', error);
    throw error;
  }
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendEnrollmentConfirmation,
  sendCourseCompletionCertificate
};
