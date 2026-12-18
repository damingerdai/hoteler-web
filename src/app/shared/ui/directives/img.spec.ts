import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, it, beforeEach } from 'vitest';
import { Img } from './img';

@Component({
    imports: [Img],
    template: `
        <img
            src="https://images.ctfassets.net/ooa29xqb8tix/2KiUooJBmI26N6u5gr2rlm/e2bb070640fe2778e1a58d160335cbe7/React_Hooks_handbook_800x600_cover_new.png?w=400&q=50"
            alt="A image for test."
        />
    `,
})
class TestApp {}

describe('Img', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestApp],
            // declarations: [TestApp],
            // schemas:      [ CUSTOM_ELEMENTS_SCHEMA ]
        }).compileComponents();
    });
    it('set img lazy attribute', () => {
        const fixture = TestBed.createComponent(TestApp);
        const imgEl = fixture.debugElement.query(By.css('img'))!
            .nativeElement as HTMLImageElement;
        expect(imgEl.hasAttribute('loading')).toBe(true);
    });
});
