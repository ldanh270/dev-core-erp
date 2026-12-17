import type { AuthDictionary } from "../vi/auth"

/** English authentication, password recovery, and user profile UI strings matching `viAuth`. */
export const enAuth: AuthDictionary = {
  messages: {
    authorizationUnavailable: {
      title: "Unable to verify access permissions",
      description:
        "The authentication server is temporarily unresponsive. Your session is still active.",
      retry: "Retry",
    },
    sessionExpired: "Your session has expired. Please sign in again.",
  },
  login: {
    heroTitle: "Designed for Individuals",
    heroDescription: "See the analytics and grow your data remotely, from anywhere!",
    title: "Login",
    usernameLabel: "Username",
    passwordLabel: "Password",
    showPassword: "Show password",
    hidePassword: "Hide password",
    submit: "Login",
    submitting: "Logging in...",
    orDivider: "or",
    resetPasswordAction: "Reset Password",
    erdLink: "View Data Architecture & ERD Diagram (75 Tables)",
    toasts: {
      loginFailed: "Login failed. Please try again.",
    },
  },
  forgotPassword: {
    title: "Forgot Password",
    description:
      "Please enter your email address. We will send a password reset link to this email.",
    emailLabel: "Email",
    emailPlaceholder: "Enter your email...",
    submit: "Send request",
    submitting: "Sending...",
    toasts: {
      emailRequired: "Please enter your email address",
      requestSent: "A password reset link has been sent to your email.",
      requestFailed: "An error occurred while sending the request",
    },
  },
  resetPassword: {
    pageTitle: "Reset Password",
    pageDescription: "Set a new password for your account to continue accessing the system.",
    formTitle: "Set a new password",
    formDescription: "Enter a secure new password for your account.",
    newPasswordLabel: "New password",
    submit: "Reset password",
    backToLogin: "Back to login",
    validatingToken: "Verifying link...",
    invalidTokenTitle: "Invalid link",
    invalidTokenDescription:
      "This password reset link has expired or does not exist. Please request a new one.",
    toasts: {
      resetSuccess: "Your password has been reset successfully. Please sign in.",
      resetFailed: "Unable to reset password",
    },
  },
  profile: {
    tabs: {
      profile: "Profile Info",
      password: "Change Password",
    },
    actions: {
      editProfile: "Edit profile",
    },
    fields: {
      fullName: "Full name",
      phone: "Phone number",
      dateOfBirth: "Date of birth",
      nationalId: "National ID",
      address: "Permanent address",
      contactEmail: "Contact email",
      position: "Position",
      systemRoles: "System roles",
      employeeType: "Employment type",
      workScheduleType: "Work schedule",
      startDate: "Start date",
      employmentStatus: "Employment status",
    },
    overview: {
      notUpdated: "Not updated",
      personalInfoTitle: "Personal information",
      contactInfoTitle: "Contact information",
      jobInfoTitle: "Work information",
    },
    sidebar: {
      changeAvatar: "Change avatar",
      noPosition: "Position not updated",
      uploadingAvatar: "Uploading avatar...",
      systemAccountTitle: "System account",
      username: "Username",
      employeeCode: "Employee ID",
    },
    edit: {
      title: "Edit personal profile",
      cancel: "Cancel",
      saving: "Saving...",
      saveChanges: "Save changes",
      phonePlaceholder: "e.g. 0901234567",
    },
    password: {
      title: "Change account password",
      description: "Please enter your current password and set a new password.",
      oldPasswordLabel: "Current password",
      newPasswordLabel: "New password",
      confirmPasswordLabel: "Confirm new password",
      clearInputs: "Clear fields",
      submit: "Update password",
    },
    employeeLink: {
      title: "Linked attendance profile",
      description: "Select the employee record used for My Schedule and the attendance scanner.",
      selectPlaceholder: "Select an employee profile",
      useOwnAccount: "Use my own account ({{fullName}})",
      currentlyLinked: "Currently linked: {{fullName}}",
      notLinked: "No other profile linked — using your signed-in account data.",
      saveButton: "Save link",
      toasts: {
        updateSuccess: "Linked attendance profile updated",
        updateFailed: "Unable to update linked profile",
      },
    },
    validation: {
      fullNameMin: "Full name must be at least 2 characters",
      phoneInvalid: "Invalid phone number",
      nationalIdMin: "National ID must be at least 9 characters",
      oldPasswordRequired: "Current password is required",
      newPasswordMin: "New password must be at least 8 characters",
      newPasswordComplexity:
        "Password must include at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character",
      confirmPasswordRequired: "Please confirm your new password",
      confirmPasswordMismatch: "Confirmation password does not match",
    },
    toasts: {
      profileUpdateSuccess: "Profile updated successfully!",
      profileUpdateFailed: "Unable to update profile information",
      passwordChangeSuccess: "Password changed successfully!",
      passwordChangeFailed: "Failed to change password. Please check your details and try again.",
      avatarUploadSuccess: "Avatar updated successfully!",
      avatarUploadFailed: "Unable to upload avatar",
      avatarUploadShortError: "Unable to upload image",
    },
    enums: {
      roles: {
        admin: "Administrator",
        generalManager: "General Manager",
        hrManager: "HR Manager",
        teamLeader: "Team Leader",
        employee: "Employee",
      },
      status: {
        active: "Active",
        inactive: "Inactive",
        onLeave: "On leave",
        terminated: "Terminated",
      },
      employeeType: {
        fullTime: "Full-time",
        partTime: "Part-time",
        contractor: "Contractor",
        intern: "Intern",
      },
      workScheduleType: {
        fullTime: "Full-time",
        partTime: "Part-time",
      },
    },
  },
}
