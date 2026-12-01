import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateRoomGroupDialog } from './create-room-group-dialog';

describe('CreateRoomGroupDialog', () => {
    let component: CreateRoomGroupDialog;
    let fixture: ComponentFixture<CreateRoomGroupDialog>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CreateRoomGroupDialog],
        }).compileComponents();

        fixture = TestBed.createComponent(CreateRoomGroupDialog);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
