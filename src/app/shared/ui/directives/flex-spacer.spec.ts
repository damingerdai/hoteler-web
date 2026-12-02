import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, it, expect, beforeEach } from 'vitest';
import { FlexSpacer } from './flex-spacer';

@Component({
    imports: [FlexSpacer],
    template: `
        <nav style="display: flex">
            <div flexSpacer></div>
        </nav>
    `,
})
export class FlexSpacerDirectiveTestComponent {}

describe('FlexSpacer', () => {
    let fixture: ComponentFixture<FlexSpacerDirectiveTestComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [FlexSpacerDirectiveTestComponent],
            // declarations: [FlexSpacerDirectiveTestComponent],
            // schemas:      [ CUSTOM_ELEMENTS_SCHEMA ]
        }).compileComponents();
        fixture = TestBed.createComponent(FlexSpacerDirectiveTestComponent);
        fixture.detectChanges(); // initial binding
    });
    it('div flex-grow style should be 1', () => {
        const div = fixture.debugElement.query(By.css('div'))!
            .nativeElement as HTMLDivElement;
        expect(div.style.flexGrow).toBe('1');
    });
});
