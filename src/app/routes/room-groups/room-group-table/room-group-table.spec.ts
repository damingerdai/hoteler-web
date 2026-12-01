import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RoomGroupTable } from './room-group-table';

describe('RoomGroupTable', () => {
    let component: RoomGroupTable;
    let fixture: ComponentFixture<RoomGroupTable>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [RoomGroupTable],
        }).compileComponents();

        fixture = TestBed.createComponent(RoomGroupTable);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
