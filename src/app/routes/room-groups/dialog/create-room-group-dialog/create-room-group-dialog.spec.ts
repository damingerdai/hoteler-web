import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateRoomGroupDialog } from './create-room-group-dialog';
import { vi, expect } from 'vitest';
import { of } from 'rxjs';
import { MatDialogRef } from '@angular/material/dialog';
import { RoomGroupData } from 'src/app/core/services/room-group';
import { HotToastService } from '@ngxpert/hot-toast';

describe('CreateRoomGroupDialog', () => {
    let component: CreateRoomGroupDialog;
    let fixture: ComponentFixture<CreateRoomGroupDialog>;
    let dialogRefMock: { close: ReturnType<typeof vi.fn> };
    let roomGroupApiMock: { create: ReturnType<typeof vi.fn> };
    let toastMock: Record<'info' | 'error', ReturnType<typeof vi.fn>>;

    beforeEach(async () => {
        dialogRefMock = {
            close: vi.fn(),
        };
        roomGroupApiMock = {
            create: vi
                .fn()
                .mockReturnValue(
                    of({ status: 200, data: crypto.randomUUID() })
                ),
        };
        toastMock = {
            info: vi.fn(),
            error: vi.fn(),
        };
        await TestBed.configureTestingModule({
            imports: [CreateRoomGroupDialog],
            providers: [
                {
                    provide: MatDialogRef,
                    useValue: dialogRefMock,
                },
                {
                    provide: RoomGroupData,
                    useValue: roomGroupApiMock,
                },
                {
                    provide: HotToastService,
                    useValue: toastMock,
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(CreateRoomGroupDialog);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should close dialog with undefined on cancel', () => {
        component.onCancel();
        expect(dialogRefMock.close).toHaveBeenCalledWith(undefined);
    });
});
