import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RoomGroupTable } from './room-group-table';
import { describe, it, expect, beforeEach } from 'vitest';
import { RoomGroupWithCountRows } from 'src/app/core/models/room-groups';

describe('RoomGroupTable', () => {
    let component: RoomGroupTable;
    let fixture: ComponentFixture<RoomGroupTable>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [RoomGroupTable],
        }).compileComponents();

        fixture = TestBed.createComponent(RoomGroupTable);
        component = fixture.componentInstance;
        fixture.componentRef.setInput(
            'roomGroups',
            [] as unknown as RoomGroupWithCountRows
        );
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
