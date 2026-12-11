import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UpdateRoomGroupDialog } from './update-room-group-dialog';
import { vi, expect } from 'vitest';
import { of } from 'rxjs';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { RoomGroupData } from 'src/app/core/services/room-group';
import { HotToastService } from '@ngxpert/hot-toast';

describe('UpdateRoomGroupDialog', () => {
    let component: UpdateRoomGroupDialog;
    let fixture: ComponentFixture<UpdateRoomGroupDialog>;
    let dialogRefMock: { close: ReturnType<typeof vi.fn> };
    let roomGroupApiMock: { update: ReturnType<typeof vi.fn> };
    let toastMock: Record<'info' | 'error', ReturnType<typeof vi.fn>>;

    beforeEach(async () => {
        dialogRefMock = {
            close: vi.fn(),
        };
        roomGroupApiMock = {
            update: vi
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
            imports: [UpdateRoomGroupDialog],
            providers: [
                {
                    provide: MAT_DIALOG_DATA,
                    useValue: {
                        groupId: 'group-1',
                        type: 'FLOOR',
                        code: 'F1',
                        name: 'First',
                        sortOrder: 0,
                        active: false,
                    },
                },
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

        fixture = TestBed.createComponent(UpdateRoomGroupDialog);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should save a trimmed name and allow an inactive group', async () => {
        component.model.update((value) => ({ ...value, name: ' Updated ' }));
        await component.onSubmit(new Event('submit'));
        expect(roomGroupApiMock.update).toHaveBeenCalledWith({
            groupId: 'group-1',
            name: 'Updated',
            sortOrder: 0,
            active: false,
        });
        expect(dialogRefMock.close).toHaveBeenCalledWith(
            expect.objectContaining({ name: 'Updated', active: false })
        );
    });

    it('should close dialog with undefined on cancel', () => {
        component.onCancel();
        expect(dialogRefMock.close).toHaveBeenCalledWith(undefined);
    });
});
