import { NgModule } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { BrowserModule } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { LocalStorage } from 'src/app/core/services/local-storage';
import { UserSession } from 'src/app/core/services/settings/user-session';
import { ApiTestingModule } from 'src/app/core/testings';

import { LoginPage } from './login-page';

describe('LoginPage', () => {
    let component: LoginPage;
    let fixture: ComponentFixture<LoginPage>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestApp, RouterTestingModule, LoginPage],
            declarations: [],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LoginPage);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});

@NgModule({
    providers: [LocalStorage, UserSession],
    exports: [
        BrowserModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        RouterTestingModule,
        NoopAnimationsModule,
        ApiTestingModule,
    ],
})
class TestApp {}
