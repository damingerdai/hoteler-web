import {
    ComponentFixture,
    TestBed,
    fakeAsync,
    tick,
} from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { HotToastService } from '@ngxpert/hot-toast';
import { NgxDomConfettiService } from 'ngx-dom-confetti';
import { NEVER, of } from 'rxjs';
import { UserData } from 'src/app/core/services/user/user-data';
import { vi, expect, describe } from 'vitest';

import { RegisterPage } from './register-page';

describe('RegisterPage', () => {
    let component: RegisterPage;
    let fixture: ComponentFixture<RegisterPage>;
    let router: Router;
    let userDataMock: { createUser: ReturnType<typeof vi.fn> };
    let toastMock: {
        success: ReturnType<typeof vi.fn>;
        error: ReturnType<typeof vi.fn>;
    };
    let confettiOpenSpy: ReturnType<typeof vi.fn>;

    const fillValidForm = () => {
        component.form.setValue({
            username: 'hotelier',
            password: 'secret123',
            confirmPassword: 'secret123',
        });
    };

    beforeEach(async () => {
        userDataMock = {
            createUser: vi.fn().mockReturnValue(of({ status: 200 })),
        };
        toastMock = {
            success: vi.fn(),
            error: vi.fn(),
        };

        await TestBed.configureTestingModule({
            imports: [RegisterPage],
            providers: [
                provideRouter([]),
                { provide: UserData, useValue: userDataMock },
                { provide: HotToastService, useValue: toastMock },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(RegisterPage);
        component = fixture.componentInstance;
        fixture.detectChanges();
        router = TestBed.inject(Router);
        confettiOpenSpy = vi
            .spyOn(
                fixture.componentRef.injector.get(NgxDomConfettiService),
                'open'
            )
            .mockImplementation(() => undefined);
    });

    it('should create with default state', () => {
        expect(component).toBeTruthy();
        expect(component.form.valid).toBe(false);
        expect(component.isLoading).toBe(false);
        expect(component.hidePassword).toBe(true);
        expect(component.hideConfirmPassword).toBe(true);
    });

    it('should require all fields and show validation messages', () => {
        component.form.markAllAsTouched();
        fixture.detectChanges();

        expect(component.username?.hasError('required')).toBe(true);
        expect(component.password?.hasError('required')).toBe(true);
        expect(component.confirmPassword?.hasError('required')).toBe(true);

        const content = fixture.nativeElement.textContent as string;
        expect(content).toContain('请输入有效的用户名');
        expect(content).toContain('密码是必填项');
        expect(content).toContain('请再次输入密码');
    });

    it('should reject mismatched passwords and accept matching ones', () => {
        component.form.setValue({
            username: 'hotelier',
            password: 'secret123',
            confirmPassword: 'different',
        });
        component.form.markAllAsTouched();
        fixture.detectChanges();

        expect(component.form.errors).toEqual({ identityPassword: true });
        expect(component.form.valid).toBe(false);

        component.form.patchValue({ confirmPassword: 'secret123' });
        fixture.detectChanges();

        expect(component.form.errors).toBeNull();
        expect(component.form.valid).toBe(true);
    });

    it('should disable submit button until the form is valid', () => {
        const button = fixture.nativeElement.querySelector(
            'button[type="submit"]'
        ) as HTMLButtonElement;

        expect(button.disabled).toBe(true);

        fillValidForm();
        fixture.detectChanges();

        expect(button.disabled).toBe(false);
    });

    it('should toggle password visibility state and prevent event defaults', () => {
        const event = {
            stopPropagation: vi.fn(),
            preventDefault: vi.fn(),
        } as unknown as MouseEvent;

        component.toggleVisibilityPasswordIcon(event);
        component.toggleVisibilityConfirmPasswordIcon(event);

        expect(component.hidePassword).toBe(false);
        expect(component.hideConfirmPassword).toBe(false);
        expect(event.stopPropagation).toHaveBeenCalledTimes(2);
        expect(event.preventDefault).toHaveBeenCalledTimes(2);

        component.toggleVisibilityPasswordIcon(event);
        component.toggleVisibilityConfirmPasswordIcon(event);

        expect(component.hidePassword).toBe(true);
        expect(component.hideConfirmPassword).toBe(true);
    });

    it('should update password input types when visibility is toggled', () => {
        const inputs = fixture.nativeElement.querySelectorAll(
            'input[autocomplete="new-password"]'
        ) as NodeListOf<HTMLInputElement>;
        const toggleButtons = fixture.nativeElement.querySelectorAll(
            'button[aria-label="显示密码"]'
        ) as NodeListOf<HTMLButtonElement>;

        expect(toggleButtons.length).toBe(2);
        expect(inputs[0].type).toBe('password');
        expect(inputs[1].type).toBe('password');

        toggleButtons[0].click();
        fixture.detectChanges();

        expect(component.hidePassword).toBe(false);
        expect(inputs[0].type).toBe('text');
        expect(inputs[1].type).toBe('password');

        toggleButtons[1].click();
        fixture.detectChanges();

        expect(component.hideConfirmPassword).toBe(false);
        expect(inputs[1].type).toBe('text');
    });

    it('should register successfully and redirect to login after a delay', fakeAsync(() => {
        const navigateSpy = vi
            .spyOn(router, 'navigateByUrl')
            .mockResolvedValue(true);
        userDataMock.createUser.mockReturnValue(of({ status: 200 }));
        fillValidForm();

        component.register();

        expect(userDataMock.createUser).toHaveBeenCalledWith(
            'hotelier',
            'secret123'
        );
        expect(component.isLoading).toBe(true);
        expect(toastMock.success).toHaveBeenCalledWith('注册成功');
        expect(confettiOpenSpy).toHaveBeenCalledTimes(1);
        expect(confettiOpenSpy.mock.calls[0][0]).toBeInstanceOf(HTMLElement);
        expect(navigateSpy).not.toHaveBeenCalled();

        tick(1499);
        expect(navigateSpy).not.toHaveBeenCalled();

        tick(1);
        expect(navigateSpy).toHaveBeenCalledWith('login');
    }));

    it('should show server error message and reset loading state', () => {
        userDataMock.createUser.mockReturnValue(
            of({ status: 400, error: { message: '用户名已存在' } })
        );
        fillValidForm();

        component.register();

        expect(toastMock.error).toHaveBeenCalledWith('用户名已存在');
        expect(toastMock.success).not.toHaveBeenCalled();
        expect(confettiOpenSpy).not.toHaveBeenCalled();
        expect(component.isLoading).toBe(false);
    });

    it('should fall back to the default error message', () => {
        userDataMock.createUser.mockReturnValue(of({ status: 500 }));
        fillValidForm();

        component.register();

        expect(toastMock.error).toHaveBeenCalledWith('注册失败');
        expect(component.isLoading).toBe(false);
    });

    it('should ignore repeated submissions while loading', () => {
        userDataMock.createUser.mockReturnValue(NEVER);
        fillValidForm();

        component.register();
        component.register();

        expect(userDataMock.createUser).toHaveBeenCalledTimes(1);
        expect(component.isLoading).toBe(true);
    });
});
