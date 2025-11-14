import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { passwordStrength } from '../../../validators/password-strength.validator';
import { matchValidator } from '../../../validators/match.validator';
 
@Component({
  standalone: true,
  selector: 'app-signup',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './signin.component.html',
  styleUrl: './signin.component.css'
})
export class SigninComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);

  submitted = false;
  passwordVisible = false;
  confirmVisible = false;

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, passwordStrength]],
    confirm: ['', [Validators.required]]
  }, { validators: matchValidator('password', 'confirm') });

  readonly passwordRules = [
    { key: 'min', message: 'Use at least 8 characters', isValid: (value: string) => value.length >= 8 },
    { key: 'upper', message: 'Include at least one uppercase letter', isValid: (value: string) => /[A-Z]/.test(value) },
    { key: 'lower', message: 'Include at least one lowercase letter', isValid: (value: string) => /[a-z]/.test(value) },
    { key: 'number', message: 'Include at least one number', isValid: (value: string) => /\d/.test(value) }
  ] as const;

  get passwordControl() {
    return this.form.controls.password;
  }

  get confirmControl() {
    return this.form.controls.confirm;
  }

  get passwordRuleStates() {
    const value = this.passwordControl.value ?? '';
    return this.passwordRules.map(rule => ({
      key: rule.key,
      message: rule.message,
      met: rule.isValid(value)
    }));
  }

  get unmetPasswordMessages() {
    return this.passwordRuleStates.filter(rule => !rule.met).map(rule => rule.message);
  }

  shouldShowPasswordFeedback() {
    const control = this.passwordControl;
    return control.dirty || control.touched || this.submitted;
  }

  shouldShowConfirmFeedback() {
    const control = this.confirmControl;
    return control.dirty || control.touched || this.submitted;
  }

  isControlValid(controlName: 'password' | 'confirm') {
    const control = this.form.controls[controlName];
    return control.valid && (control.dirty || control.touched || this.submitted);
  }

  isControlInvalid(controlName: 'password' | 'confirm') {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched || this.submitted);
  }

  toggleVisibility(control: 'password' | 'confirm') {
    if (control === 'password') {
      this.passwordVisible = !this.passwordVisible;
    } else {
      this.confirmVisible = !this.confirmVisible;
    }
  }

  async onSubmit() {
    this.submitted = true;
    if (this.form.invalid) return;
    try {
      const { name, email, password } = this.form.getRawValue();
      this.auth.signup(name!, email!, password!).subscribe({
        next: () => location.href = '/home',
        error: err => alert(err.error?.message || 'Signup failed')
      });

      location.href = '/home';
    } catch (e: any) {
      alert(e.message || 'Signup failed');
    }
  }
}